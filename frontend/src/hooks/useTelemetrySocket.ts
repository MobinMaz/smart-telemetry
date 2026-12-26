
import { useEffect } from 'react'
import { io } from 'socket.io-client'
import { useQueryClient } from '@tanstack/react-query'

import type { Indicator } from '../types/indicator'
import type { IndicatorUpdateEvent } from '../types/indicatorUpdate'

import { useTelemetryConnectionStore } from '../stores/telemetryConnectionStore'

const SOCKET_URL = new URL('/telemetry', import.meta.env.VITE_API_BASE_URL).href

export function useTelemetrySocket() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const setStatus =
      useTelemetryConnectionStore.getState().setStatus

    setStatus('connecting')

    const socket = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true,
      withCredentials: true,
    })

    socket.on('connect', () => {
      setStatus('connected')
    })

    socket.on('indicator:update', (event: IndicatorUpdateEvent) => {

      const queryKey = ['indicators', event.deviceId]

      const cachedIndicators =
        queryClient.getQueryData<Indicator[]>(queryKey)

      if (!cachedIndicators) {
        void queryClient.invalidateQueries({ queryKey })
      } else {
        queryClient.setQueryData<Indicator[]>(
          queryKey,
          (currentIndicators) => {
            if (!currentIndicators) return currentIndicators

            return currentIndicators.map((indicator) => {
              if (
                indicator.deviceId === event.deviceId &&
                indicator.code === event.code
              ) {
                return {
                  ...indicator,
                  isOn: event.isOn,
                  updatedAt: event.updatedAt,
                }
              }

              return indicator
            })
          },
        )
      }

      void queryClient.invalidateQueries({
        queryKey: ['indicator-events', event.deviceId],
      })
    })

    socket.on('account:changed', () => {
      sessionStorage.setItem('account-updated', '1')
    })

    socket.on('disconnect', (reason) => {
      if (reason === 'io server disconnect') {
        window.dispatchEvent(new Event('session-ended'))
      }
      setStatus('disconnected')
    })

    socket.on('connect_error', (error) => {
      if (error.message === 'Unauthorized') {
        window.dispatchEvent(new Event('session-ended'))
      }
      setStatus('error')
    })

    return () => {
      socket.disconnect()
      setStatus('disconnected')
    }
  }, [queryClient])
}
