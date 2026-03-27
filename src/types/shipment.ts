export type AssignmentStatus = 'assigned' | 'unassigned'

export type TransportStatus = 'Pending' | 'In Transit' | 'Delivered'

export interface Shipment {
  id: string
  origin: string
  destination: string
  route: string
  vehicleType: string
  transportStatus: TransportStatus
  assignmentStatus: AssignmentStatus
  assignedTransporterId: string | null
}
