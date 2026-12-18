
import api from '../lib/api'
import type { IndicatorEvent } from '../types/indicatorEvent'

export async function getIndicatorEvents(
  deviceId: number,
  indicatorId: number,
): Promise<IndicatorEvent[]> {
  const response = await api.get<IndicatorEvent[]>(
    `/devices/${deviceId}/indicators/${indicatorId}/events`,
  )

  return response.data
}
