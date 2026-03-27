<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'

import { useShipmentStore } from '@/stores/shipmentStore'

const props = defineProps<{
  id: string
}>()

const shipmentStore = useShipmentStore()
const {
  selectedShipment,
  transporters,
  isLoadingSelectedShipment,
  isAssigning,
  errorCode,
  errorMessage,
} = storeToRefs(shipmentStore)

const hasRequestedShipment = ref(false)
const selectedTransporterId = ref('')
const assignmentFeedbackType = ref<'success' | 'error' | null>(null)
const assignmentFeedbackMessage = ref('')

const transportStatusClasses: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-700',
  'In Transit': 'bg-sky-100 text-sky-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
}

const assignedTransporter = computed(() => {
  const transporterId = selectedShipment.value?.assignedTransporterId
  if (!transporterId) {
    return null
  }

  return transporters.value.find((transporter) => transporter.id === transporterId) ?? null
})

const assignmentStatusClasses = computed(() =>
  selectedShipment.value?.assignmentStatus === 'assigned'
    ? 'bg-emerald-100 text-emerald-700'
    : 'bg-amber-100 text-amber-700',
)

const transportStatusBadgeClasses = computed(() => {
  const status = selectedShipment.value?.transportStatus
  return status ? transportStatusClasses[status] : 'bg-slate-100 text-slate-700'
})

const assignmentDetails = computed(() => {
  if (!selectedShipment.value) {
    return ''
  }

  if (!selectedShipment.value.assignedTransporterId) {
    return 'No transporter assigned yet.'
  }

  if (assignedTransporter.value) {
    return `${assignedTransporter.value.name} (${assignedTransporter.value.id})`
  }

  return `Assigned transporter ${selectedShipment.value.assignedTransporterId}`
})

const showLoadingState = computed(
  () => isLoadingSelectedShipment.value && !selectedShipment.value && !errorMessage.value,
)

const showNotFoundState = computed(
  () =>
    hasRequestedShipment.value &&
    !isLoadingSelectedShipment.value &&
    !selectedShipment.value &&
    errorCode.value === 'not-found',
)

const showErrorState = computed(
  () =>
    hasRequestedShipment.value &&
    !isLoadingSelectedShipment.value &&
    !selectedShipment.value &&
    errorCode.value !== 'not-found' &&
    Boolean(errorMessage.value),
)

const showFallbackNotFoundState = computed(
  () =>
    hasRequestedShipment.value &&
    !isLoadingSelectedShipment.value &&
    !selectedShipment.value &&
    !showErrorState.value,
)

const clearAssignmentFeedback = () => {
  assignmentFeedbackType.value = null
  assignmentFeedbackMessage.value = ''
}

const handleAssignmentSubmit = async () => {
  if (!selectedShipment.value) {
    return
  }

  const transporterId = selectedTransporterId.value.trim()
  clearAssignmentFeedback()

  if (!transporterId) {
    assignmentFeedbackType.value = 'error'
    assignmentFeedbackMessage.value = 'Select a transporter before submitting the assignment.'
    return
  }

  try {
    await shipmentStore.assignTransporterToShipment(selectedShipment.value.id, transporterId)
    assignmentFeedbackType.value = 'success'
    assignmentFeedbackMessage.value = `Transporter ${transporterId} assigned successfully.`
  } catch {
    assignmentFeedbackType.value = 'error'
    assignmentFeedbackMessage.value =
      errorMessage.value ?? `Unable to assign transporter ${transporterId}.`
  }
}

const loadShipmentDetail = async (id: string) => {
  hasRequestedShipment.value = true

  try {
    await shipmentStore.loadSelectedShipment(id)

    if (transporters.value.length === 0) {
      await shipmentStore.loadTransporters()
    }
  } catch {
    // Store state already captures the user-facing error branch.
  }
}

watch(
  () => props.id,
  (id) => {
    selectedTransporterId.value = ''
    clearAssignmentFeedback()
    void loadShipmentDetail(id)
  },
  { immediate: true },
)

watch(
  () => selectedShipment.value?.id,
  () => {
    selectedTransporterId.value = selectedShipment.value?.assignedTransporterId ?? ''
  },
)
</script>

<template>
  <section class="space-y-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="space-y-2">
        <RouterLink
          :to="{ name: 'shipments-list' }"
          class="inline-flex items-center text-sm font-medium text-slate-600 underline decoration-slate-300 underline-offset-4 transition hover:text-slate-900"
        >
          Back to shipments
        </RouterLink>
        <div class="space-y-1">
          <h2 class="text-xl font-semibold text-slate-900">
            {{ showNotFoundState || showFallbackNotFoundState ? 'Shipment not found.' : `Shipment ${id}` }}
          </h2>
          <p class="text-sm text-slate-600">
            {{
              showNotFoundState || showFallbackNotFoundState
                ? 'No seeded shipment matches this ID. Use the back action to return to the shipment list.'
                : 'Review the shipment route, vehicle requirement, and assignment information.'
            }}
          </p>
        </div>
      </div>

      <div
        v-if="selectedShipment"
        class="flex flex-wrap items-center gap-2"
      >
        <span
          class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium"
          :class="transportStatusBadgeClasses"
        >
          {{ selectedShipment.transportStatus }}
        </span>
        <span
          class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium"
          :class="assignmentStatusClasses"
        >
          {{ selectedShipment.assignmentStatus }}
        </span>
      </div>
    </div>

    <div
      v-if="showLoadingState"
      class="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center shadow-sm"
    >
      <p class="text-sm font-medium text-slate-900">Loading shipment details...</p>
      <p class="mt-2 text-sm text-slate-600">Fetching the latest seeded shipment record.</p>
    </div>

    <div
      v-else-if="showNotFoundState || showFallbackNotFoundState"
      class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-10 text-center shadow-sm"
    >
      <p class="text-sm font-medium text-amber-900">Shipment not found.</p>
      <p class="mt-2 text-sm text-amber-800">
        No seeded shipment matches <span class="font-semibold">{{ id }}</span>.
      </p>
      <RouterLink
        :to="{ name: 'shipments-list' }"
        class="mt-4 inline-flex min-h-11 items-center justify-center rounded-md border border-amber-300 px-4 py-2 text-sm font-medium text-amber-900 transition hover:bg-amber-100"
      >
        Back to shipment list
      </RouterLink>
    </div>

    <div
      v-else-if="showErrorState"
      class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-10 text-center shadow-sm"
    >
      <p class="text-sm font-medium text-rose-900">Unable to load this shipment.</p>
      <p class="mt-2 text-sm text-rose-700">{{ errorMessage }}</p>
      <button
        type="button"
        class="mt-4 inline-flex min-h-11 items-center justify-center rounded-md border border-rose-300 px-4 py-2 text-sm font-medium text-rose-900 transition hover:bg-rose-100"
        @click="loadShipmentDetail(id)"
      >
        Try again
      </button>
    </div>

    <div
      v-else-if="selectedShipment"
      class="space-y-4"
    >
      <div class="grid gap-4 md:grid-cols-2">
        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Route</p>
          <p class="mt-2 text-base font-semibold text-slate-900">{{ selectedShipment.route }}</p>
          <p class="mt-2 text-sm text-slate-600">
            {{ selectedShipment.origin }} to {{ selectedShipment.destination }}
          </p>
        </article>

        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Vehicle type</p>
          <p class="mt-2 text-base font-semibold text-slate-900">
            {{ selectedShipment.vehicleType }}
          </p>
          <p class="mt-2 text-sm text-slate-600">Matched against the shipment requirement.</p>
        </article>

        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Transport status
          </p>
          <div class="mt-2 flex items-center gap-3">
            <span
              class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium"
              :class="transportStatusBadgeClasses"
            >
              {{ selectedShipment.transportStatus }}
            </span>
          </div>
          <p class="mt-2 text-sm text-slate-600">Current transport progress from seeded data.</p>
        </article>

        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Assignment info
          </p>
          <div class="mt-2 flex items-center gap-3">
            <span
              class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium"
              :class="assignmentStatusClasses"
            >
              {{ selectedShipment.assignmentStatus }}
            </span>
          </div>
          <p class="mt-2 text-base font-semibold text-slate-900">{{ assignmentDetails }}</p>
          <p class="mt-2 text-sm text-slate-600">
            {{
              selectedShipment.assignmentStatus === 'assigned'
                ? 'The current transporter is loaded from the store transporters list.'
                : 'This shipment still needs a transporter assignment.'
            }}
          </p>
        </article>
      </div>

      <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Assign transporter</p>
        <p class="mt-2 text-sm text-slate-600">
          Select an available transporter from the seeded list, then submit the assignment.
        </p>

        <form
          class="mt-4 space-y-3"
          @submit.prevent="handleAssignmentSubmit"
        >
          <label
            for="transporter-id"
            class="block text-sm font-medium text-slate-900"
          >
            Transporter
          </label>
          <select
            id="transporter-id"
            v-model="selectedTransporterId"
            class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="">Select a transporter</option>
            <option
              v-for="transporter in transporters"
              :key="transporter.id"
              :value="transporter.id"
            >
              {{ transporter.name }} ({{ transporter.id }})
            </option>
          </select>

          <button
            type="submit"
            class="inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            :disabled="isAssigning"
          >
            {{ isAssigning ? 'Assigning transporter...' : 'Assign transporter' }}
          </button>
        </form>

        <p
          v-if="assignmentFeedbackMessage"
          class="mt-3 text-sm"
          :class="assignmentFeedbackType === 'success' ? 'text-emerald-700' : 'text-rose-700'"
        >
          {{ assignmentFeedbackMessage }}
        </p>
      </article>
    </div>
  </section>
</template>
