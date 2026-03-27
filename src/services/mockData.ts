import type { Shipment } from '@/types/shipment'
import type { Transporter } from '@/types/transporter'

export const seededTransporters: Transporter[] = [
  {
    id: 'trp-001',
    name: 'Apex Logistics',
    vehicleTypes: ['Truck', 'Van'],
    available: true,
  },
  {
    id: 'trp-002',
    name: 'Northline Freight',
    vehicleTypes: ['Flatbed', 'Truck'],
    available: true,
  },
  {
    id: 'trp-003',
    name: 'Swift Haul',
    vehicleTypes: ['Van'],
    available: false,
  },
]

export const seededShipments: Shipment[] = [
  {
    id: 'shp-001',
    origin: 'Seattle Warehouse',
    destination: 'Portland Depot',
    route: 'Seattle Warehouse → Portland Depot',
    vehicleType: 'Truck',
    transportStatus: 'Pending',
    assignmentStatus: 'assigned',
    assignedTransporterId: 'trp-001',
  },
  {
    id: 'shp-002',
    origin: 'San Jose Hub',
    destination: 'Sacramento Yard',
    route: 'San Jose Hub → Sacramento Yard',
    vehicleType: 'Van',
    transportStatus: 'In Transit',
    assignmentStatus: 'unassigned',
    assignedTransporterId: null,
  },
  {
    id: 'shp-003',
    origin: 'Dallas Terminal',
    destination: 'Austin Station',
    route: 'Dallas Terminal → Austin Station',
    vehicleType: 'Flatbed',
    transportStatus: 'Delivered',
    assignmentStatus: 'assigned',
    assignedTransporterId: 'trp-003',
  },
]
