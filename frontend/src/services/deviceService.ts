
import api from '../lib/api'
import type { Device } from '../types/device'

export const getDevices = async (): Promise<Device[]> => {
  const response = await api.get<Device[]>('/devices')

  return response.data
}

export async function deleteDevice(id: number): Promise<void> {
  await api.delete(`/devices/${id}`)
}

export type DeviceFields = Pick<Device, 'name' | 'location'>

export async function saveDevice(fields: DeviceFields, id?: number) {
  const response = id === undefined
    ? await api.post<Device>('/devices', fields)
    : await api.put<Device>(`/devices/${id}`, fields)

  return response.data
}
