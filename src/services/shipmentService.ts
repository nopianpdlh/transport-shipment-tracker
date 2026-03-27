import { seededShipments, seededTransporters } from '@/services/mockData'
import type { Shipment, TransportStatus } from '@/types/shipment'
import type { Transporter } from '@/types/transporter'

const SERVICE_DELAY_MS = 300

const statusProgression: Record<TransportStatus, TransportStatus> = {
  Pending: 'In Transit',
  'In Transit': 'Delivered',
  Delivered: 'Delivered',
}

export type ShipmentServiceErrorCode =
  | 'not-found'
  | 'validation'
  | 'invalid-transporter'
  | 'unavailable-transporter'

export class ShipmentServiceError extends Error {
  public readonly code: ShipmentServiceErrorCode

  constructor(code: ShipmentServiceErrorCode, message: string) {
    super(message)
    this.code = code
    this.name = 'ShipmentServiceError'
  }
}

const shipments: Shipment[] = seededShipments.map((shipment) => ({ ...shipment }))
const transporters: Transporter[] = seededTransporters.map((transporter) => ({ ...transporter }))

const wait = async () => {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, SERVICE_DELAY_MS)
  })
}

const toShipmentView = (shipment: Shipment): Shipment => ({
  ...shipment,
})

const toTransporterView = (transporter: Transporter): Transporter => ({
  ...transporter,
})

export const listShipments = async (): Promise<Shipment[]> => {
  await wait()
  return shipments.map(toShipmentView)
}

export const getShipmentById = async (id: string): Promise<Shipment> => {
  await wait()

  const shipment = shipments.find((item) => item.id === id)
  if (!shipment) {
    throw new ShipmentServiceError('not-found', `Shipment ${id} was not found.`)
  }

  return toShipmentView(shipment)
}

export const listTransporters = async (): Promise<Transporter[]> => {
  await wait()
  return transporters.map(toTransporterView)
}

export const assignTransporter = async (
  shipmentId: string,
  transporterId: string,
): Promise<Shipment> => {
  await wait()

  const shipment = shipments.find((item) => item.id === shipmentId)
  if (!shipment) {
    throw new ShipmentServiceError('not-found', `Shipment ${shipmentId} was not found.`)
  }

  const normalizedTransporterId = transporterId.trim()
  if (!normalizedTransporterId) {
    throw new ShipmentServiceError('validation', 'Transporter ID is required.')
  }

  const transporter = transporters.find((item) => item.id === normalizedTransporterId)
  if (!transporter) {
    throw new ShipmentServiceError(
      'invalid-transporter',
      `Transporter ${normalizedTransporterId} is invalid.`,
    )
  }

  if (!transporter.available) {
    throw new ShipmentServiceError(
      'unavailable-transporter',
      `Transporter ${normalizedTransporterId} is unavailable.`,
    )
  }

  shipment.assignedTransporterId = normalizedTransporterId
  shipment.assignmentStatus = 'assigned'

  return toShipmentView(shipment)
}

export const advanceShipmentStatuses = async (): Promise<Shipment[]> => {
  await wait()

  for (const shipment of shipments) {
    shipment.transportStatus = statusProgression[shipment.transportStatus]
  }

  return shipments.map(toShipmentView)
}
