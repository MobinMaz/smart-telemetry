
import { useQuery } from '@tanstack/react-query'

import { getIndicatorEvents } from '../services/indicatorEventService'

export function useIndicatorEvents(
  deviceId: number,
  indicatorId: number,
) {
  return useQuery({
    queryKey: ['indicator-events', deviceId, indicatorId],
    queryFn: () => getIndicatorEvents(deviceId, indicatorId),
    enabled: deviceId > 0 && indicatorId > 0,
    staleTime: 30_000,
  })
}
