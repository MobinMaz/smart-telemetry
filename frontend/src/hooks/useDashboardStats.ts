
import { useQueries } from '@tanstack/react-query'

import type { Device } from '../types/device'
import type { Indicator } from '../types/indicator'
import { getIndicators } from '../services/indicatorService'

export function useDashboardStats(devices: Device[] = []) {
  const indicatorQueries = useQueries({
    queries: devices.map((device) => ({
      queryKey: ['indicators', device.id],
      queryFn: () => getIndicators(device.id),
    })),
  })

  const totalDevices = devices.length

  const onlineDevices = devices.filter(
    (device) => device.status === 'online',
  ).length

  const offlineDevices = devices.filter(
    (device) => device.status === 'offline',
  ).length

  const indicatorsLoading = indicatorQueries.some(
    (query) => query.isLoading,
  )

  const indicatorsError = indicatorQueries.some(
    (query) => query.isError,
  )

  const allIndicators = indicatorQueries.flatMap(
    (query) => query.data ?? [],
  ) as Indicator[]

  const totalIndicators = allIndicators.length

  const activeIndicators = allIndicators.filter(
    (indicator) => indicator.isOn,
  ).length

  return {
    totalDevices,
    onlineDevices,
    offlineDevices,
    totalIndicators,
    activeIndicators,
    indicatorsLoading,
    indicatorsError,
  }
}
