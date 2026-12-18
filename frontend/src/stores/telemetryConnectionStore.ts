
import { create } from 'zustand'

export type TelemetryConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error'

interface TelemetryConnectionState {
  status: TelemetryConnectionStatus
  setStatus: (status: TelemetryConnectionStatus) => void
}

export const useTelemetryConnectionStore =
  create<TelemetryConnectionState>((set) => ({
    status: 'connecting',
    setStatus: (status) => set({ status }),
  }))
