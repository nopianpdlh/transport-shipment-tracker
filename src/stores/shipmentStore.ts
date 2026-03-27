import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import * as shipmentService from '@/services/shipmentService'
import type { Shipment } from '@/types/shipment'
import type { Transporter } from '@/types/transporter'

type ShipmentServiceErrorCode = shipmentService.ShipmentServiceErrorCode

const REALTIME_INTERVAL_MS = 3000

export const useShipmentStore = defineStore('shipment', () => {
  const shipments = ref<Shipment[]>([])
  const transporters = ref<Transporter[]>([])
  const selectedShipmentId = ref<string | null>(null)

  const isLoadingShipments = ref(false)
  const isLoadingTransporters = ref(false)
  const isLoadingSelectedShipment = ref(false)
  const isAssigning = ref(false)

  const errorMessage = ref<string | null>(null)
  const errorCode = ref<ShipmentServiceErrorCode | null>(null)

  const realtimeTimer = ref<ReturnType<typeof setInterval> | null>(null)

  const selectedShipment = computed(() => {
    if (!selectedShipmentId.value) {
      return null
    }

    return shipments.value.find((shipment) => shipment.id === selectedShipmentId.value) ?? null
  })

  const applyServiceErrorState = (error: unknown) => {
    if (error instanceof shipmentService.ShipmentServiceError) {
      errorMessage.value = error.message
      errorCode.value = error.code
      return
    }

    errorMessage.value = 'Unexpected shipment service error.'
    errorCode.value = null
  }

  const clearErrorState = () => {
    errorMessage.value = null
    errorCode.value = null
  }

  const upsertShipment = (nextShipment: Shipment) => {
    const existingIndex = shipments.value.findIndex((shipment) => shipment.id === nextShipment.id)
    if (existingIndex >= 0) {
      shipments.value.splice(existingIndex, 1, nextShipment)
      return
    }

    shipments.value.push(nextShipment)
  }

  const loadShipments = async () => {
    isLoadingShipments.value = true
    clearErrorState()

    try {
      shipments.value = await shipmentService.listShipments()
      return shipments.value
    } catch (error) {
      applyServiceErrorState(error)
      throw error
    } finally {
      isLoadingShipments.value = false
    }
  }

  const loadTransporters = async () => {
    isLoadingTransporters.value = true
    clearErrorState()

    try {
      transporters.value = await shipmentService.listTransporters()
      return transporters.value
    } catch (error) {
      applyServiceErrorState(error)
      throw error
    } finally {
      isLoadingTransporters.value = false
    }
  }

  const getShipmentById = (id: string) => {
    return shipments.value.find((shipment) => shipment.id === id) ?? null
  }

  const loadSelectedShipment = async (id: string) => {
    selectedShipmentId.value = id
    clearErrorState()

    const cachedShipment = getShipmentById(id)
    if (cachedShipment) {
      return cachedShipment
    }

    isLoadingSelectedShipment.value = true
    try {
      const shipment = await shipmentService.getShipmentById(id)
      upsertShipment(shipment)
      return shipment
    } catch (error) {
      applyServiceErrorState(error)
      throw error
    } finally {
      isLoadingSelectedShipment.value = false
    }
  }

  const assignTransporterToShipment = async (shipmentId: string, transporterId: string) => {
    isAssigning.value = true
    clearErrorState()

    try {
      const shipment = await shipmentService.assignTransporter(shipmentId, transporterId)
      upsertShipment(shipment)
      selectedShipmentId.value = shipment.id
      return shipment
    } catch (error) {
      applyServiceErrorState(error)
      throw error
    } finally {
      isAssigning.value = false
    }
  }

  const refreshShipmentStatuses = async () => {
    clearErrorState()

    try {
      shipments.value = await shipmentService.advanceShipmentStatuses()
      return shipments.value
    } catch (error) {
      applyServiceErrorState(error)
      throw error
    }
  }

  const startRealtimeShipmentUpdates = () => {
    if (realtimeTimer.value) {
      return
    }

    realtimeTimer.value = setInterval(() => {
      void refreshShipmentStatuses()
    }, REALTIME_INTERVAL_MS)
  }

  const stopRealtimeShipmentUpdates = () => {
    if (!realtimeTimer.value) {
      return
    }

    clearInterval(realtimeTimer.value)
    realtimeTimer.value = null
  }

  return {
    shipments,
    transporters,
    selectedShipmentId,
    selectedShipment,
    isLoadingShipments,
    isLoadingTransporters,
    isLoadingSelectedShipment,
    isAssigning,
    errorMessage,
    errorCode,
    loadShipments,
    loadTransporters,
    getShipmentById,
    loadSelectedShipment,
    assignTransporterToShipment,
    refreshShipmentStatuses,
    startRealtimeShipmentUpdates,
    stopRealtimeShipmentUpdates,
  }
})
