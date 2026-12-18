
import { Routes, Route, Navigate } from 'react-router-dom'

import AppLayout from '../../components/layout/AppLayout'

import DashboardPage from '../../pages/DashboardPage'
import DeviceDetailsPage from '../../pages/DeviceDetailsPage'
import DevicesPage from '../../pages/DevicesPage'
import AlertsPage from '../../pages/AlertsPage'
import EventsPage from '../../pages/EventsPage'
import SettingsPage from '../../pages/SettingsPage'
import NotFoundPage from '../../pages/NotFoundPage'

function AppRouter() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />

        <Route path="/devices" element={<DevicesPage />} />
        <Route path="/devices/:id" element={<DeviceDetailsPage />} />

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
