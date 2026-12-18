
import { useQuery } from '@tanstack/react-query'
import { getIndicators } from '../services/indicatorService'

export function useIndicators(deviceId: number) {
  return useQuery({
    queryKey: ['indicators', deviceId],
    queryFn: () => getIndicators(deviceId),
    enabled: Number.isFinite(deviceId) && deviceId > 0,
  })
}
