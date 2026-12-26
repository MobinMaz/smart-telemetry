
import { lazy, Suspense, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'

import AppLayout from '../../components/layout/AppLayout'

import DashboardPage from '../../pages/DashboardPage'
import LoginPage from '../../pages/LoginPage'
import api from '../../lib/api'
import DevicesPage from '../../pages/DevicesPage'
import AlertsPage from '../../pages/AlertsPage'
import EventsPage from '../../pages/EventsPage'
import SettingsPage from '../../pages/SettingsPage'
import NotFoundPage from '../../pages/NotFoundPage'

const DeviceDetailsPage = lazy(() => import('../../pages/DeviceDetailsPage'))

function AppRouter() {
  const location = useLocation()
  const client = useQueryClient()
  const session = useQuery({
    queryKey: ['session'],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<{ expiresAt: number }>('/auth/session', { signal })
      return data.expiresAt
    },
    retry: false,
    refetchOnWindowFocus: 'always',
    networkMode: 'always',
  })

  useEffect(() => {
    if (!session.data) return
    const end = () => {
      client.clear()
      window.location.replace('/login')
    }
    const timer = window.setTimeout(end, Math.max(0, session.data - Date.now()))
    const channel = new BroadcastChannel('panel-session')
    channel.onmessage = end
    window.addEventListener('session-ended', end)
    return () => {
      window.clearTimeout(timer)
      channel.close()
      window.removeEventListener('session-ended', end)
    }
  }, [client, session.data])

  if (session.isPending) return <p role="status" className="p-8 text-center">در حال بررسی ورود…</p>
  if (session.isError || !session.data) {
    if (location.pathname === '/login') return <LoginPage />
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  if (location.pathname === '/login') {
    const from = location.state?.from
    return <Navigate replace to={typeof from === 'string' && /^\/(?![/\\])/.test(from) ? from : '/'} />
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />

        <Route path="/devices" element={<DevicesPage />} />
        <Route path="/devices/:id" element={<Suspense fallback={<p role="status" className="p-8">در حال بارگذاری تابلو…</p>}><DeviceDetailsPage /></Suspense>} />

        <Route path="/alerts" element={<AlertsPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/settings" element={<SettingsPage />} />

        <Route path="/monitoring" element={<Navigate to="/devices" replace />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default AppRouter
