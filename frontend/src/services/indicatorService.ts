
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

export type IndicatorFields = Pick<Indicator, 'code' | 'name' | 'color' | 'description'>

export async function createIndicator(deviceId: number, fields: IndicatorFields) {
  const { data } = await api.post<Indicator>(`/devices/${deviceId}/indicators`, fields)
  return data
}
