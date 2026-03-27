import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('shipment assignment behavior', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('assigns trp-002 to shp-002 and marks shipment assigned', async () => {
    const shipmentService = await import('@/services/shipmentService')

    const assignmentPromise = shipmentService.assignTransporter('shp-002', 'trp-002')
    await vi.advanceTimersByTimeAsync(300)
    const updatedShipment = await assignmentPromise

    expect(updatedShipment.id).toBe('shp-002')
    expect(updatedShipment.assignedTransporterId).toBe('trp-002')
    expect(updatedShipment.assignmentStatus).toBe('assigned')
    expect(updatedShipment.transportStatus).toBe('In Transit')
  })

  it('rejects empty transporter selection for shp-002 with validation error', async () => {
    const shipmentService = await import('@/services/shipmentService')

    const assignmentPromise = shipmentService.assignTransporter('shp-002', '')
    const rejectionAssertion = expect(assignmentPromise).rejects.toMatchObject({
      code: 'validation',
      message: 'Transporter ID is required.',
    })

    await vi.advanceTimersByTimeAsync(300)
    await rejectionAssertion
  })
})
