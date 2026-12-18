
import api from '../lib/api'
import type { Indicator } from '../types/indicator'

export const getIndicators = async (
  deviceId: number,
): Promise<Indicator[]> => {
  const response = await api.get<Indicator[]>(
    `/devices/${deviceId}/indicators`,
  )

  return response.data
}
