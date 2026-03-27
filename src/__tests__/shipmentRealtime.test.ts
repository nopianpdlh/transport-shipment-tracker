import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('shipment realtime status progression', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('advances shp-001 from Pending to In Transit to Delivered on deterministic ticks', async () => {
    const { createPinia, setActivePinia } = await import('pinia')
    const { useShipmentStore } = await import('@/stores/shipmentStore')

    setActivePinia(createPinia())
    const shipmentStore = useShipmentStore()

    const loadShipmentsPromise = shipmentStore.loadShipments()
    await vi.advanceTimersByTimeAsync(300)
    await loadShipmentsPromise

    expect(shipmentStore.getShipmentById('shp-001')?.transportStatus).toBe('Pending')

    shipmentStore.startRealtimeShipmentUpdates()

    await vi.advanceTimersByTimeAsync(3300)
    expect(shipmentStore.getShipmentById('shp-001')?.transportStatus).toBe('In Transit')

    await vi.advanceTimersByTimeAsync(3300)
    expect(shipmentStore.getShipmentById('shp-001')?.transportStatus).toBe('Delivered')

    await vi.advanceTimersByTimeAsync(3300)
    expect(shipmentStore.getShipmentById('shp-001')?.transportStatus).toBe('Delivered')

    shipmentStore.stopRealtimeShipmentUpdates()
  })
})
