
import { useEffect } from 'react'
import { io } from 'socket.io-client'
import { useQueryClient } from '@tanstack/react-query'

import type { Indicator } from '../types/indicator'
import type { IndicatorUpdateEvent } from '../types/indicatorUpdate'

import { useTelemetryConnectionStore } from '../stores/telemetryConnectionStore'

const SOCKET_URL = 'http://localhost:3000/telemetry'

export function useTelemetrySocket() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const setStatus =
      useTelemetryConnectionStore.getState().setStatus

    setStatus('connecting')

    const socket = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true,
    })

    socket.on('connect', () => {
      console.log('Telemetry connected:', socket.id)
      setStatus('connected')
    })

    socket.on('indicator:update', (event: IndicatorUpdateEvent) => {
      console.log('Indicator Update Received:', event)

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

    socket.on('disconnect', (reason) => {
      console.log('Telemetry disconnected:', reason)
      setStatus('disconnected')
    })

    socket.on('connect_error', (error) => {
      console.error('Telemetry connection error:', error.message)
      setStatus('error')
    })

    return () => {
      socket.disconnect()
      setStatus('disconnected')
    }
  }, [queryClient])
}
