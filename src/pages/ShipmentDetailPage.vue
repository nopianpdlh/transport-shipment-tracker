<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'

import { useShipmentStore } from '@/stores/shipmentStore'
import type { AssignmentStatus, TransportStatus } from '@/types/shipment'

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

const transportStatusBadgeStyles: Record<TransportStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800 ring-1 ring-inset ring-amber-200',
  'In Transit': 'bg-sky-100 text-sky-800 ring-1 ring-inset ring-sky-200',
  Delivered: 'bg-emerald-100 text-emerald-800 ring-1 ring-inset ring-emerald-200',
}

const assignmentStatusBadgeStyles: Record<AssignmentStatus, string> = {
  assigned: 'bg-emerald-100 text-emerald-800 ring-1 ring-inset ring-emerald-200',
  unassigned: 'bg-amber-100 text-amber-800 ring-1 ring-inset ring-amber-200',
}

const transportStatusSupportingCopy: Record<TransportStatus, string> = {
  Pending: 'The shipment is staged and ready to depart.',
  'In Transit': 'The route is active and moving as planned.',
  Delivered: 'The shipment has completed its route.',
}

const assignmentStatusSupportingCopy: Record<AssignmentStatus, string> = {
  assigned: 'A transporter is already linked to this shipment.',
  unassigned: 'A transporter still needs to be assigned.',
}

const assignedTransporter = computed(() => {
  const transporterId = selectedShipment.value?.assignedTransporterId
  if (!transporterId) {
    return null
  }

  return transporters.value.find((transporter) => transporter.id === transporterId) ?? null
})

const assignmentStatusBadgeClasses = computed(() =>
  selectedShipment.value?.assignmentStatus === 'assigned'
    ? assignmentStatusBadgeStyles.assigned
    : assignmentStatusBadgeStyles.unassigned,
)

const transportStatusBadgeClasses = computed(() => {
  const status = selectedShipment.value?.transportStatus
  return status
    ? transportStatusBadgeStyles[status]
    : 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200'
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

const shipmentTitle = computed(() =>
  showNotFoundState.value || showFallbackNotFoundState.value ? 'Shipment not found.' : `Shipment ${props.id}`,
)

const shipmentSupportingCopy = computed(() => {
  if (showNotFoundState.value || showFallbackNotFoundState.value) {
    return 'No seeded shipment matches this ID. Return to the shipment board to continue.'
  }

  if (showErrorState.value) {
    return 'The shipment workspace could not be prepared. Review the issue below and retry.'
  }

  if (showLoadingState.value) {
    return 'Preparing route, assignment, and current transport status.'
  }

  return 'Review route fit, vehicle requirements, and assignment readiness in one focused workspace.'
})

const transportSupportingText = computed(() => {
  const status = selectedShipment.value?.transportStatus
  return status ? transportStatusSupportingCopy[status] : 'Status will appear once the shipment is available.'
})

const assignmentSupportingText = computed(() => {
  const status = selectedShipment.value?.assignmentStatus
  return status
    ? assignmentStatusSupportingCopy[status]
    : 'Assignment readiness will appear once the shipment is available.'
})

const assignmentWorkspaceCopy = computed(() =>
  selectedShipment.value?.assignmentStatus === 'assigned'
    ? 'Keep the current transporter or choose another seeded option to reassign this shipment.'
    : 'Choose an available transporter from the seeded roster and submit to confirm assignment.',
)

const getTransporterOptionLabel = (transporter: (typeof transporters.value)[number]) => {
  const availabilitySuffix = transporter.available ? '' : ' — unavailable'
  return `${transporter.name} (${transporter.id})${availabilitySuffix}`
}

const isTransporterSelectable = (transporter: (typeof transporters.value)[number]) => transporter.available

const assignmentButtonLabel = computed(() => {
  if (isAssigning.value) {
    return 'Assigning transporter...'
  }

  return selectedShipment.value?.assignmentStatus === 'assigned'
    ? 'Update transporter assignment'
    : 'Assign transporter'
})

const assignmentFeedbackPanelClasses = computed(() =>
  assignmentFeedbackType.value === 'success'
    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
    : 'border-rose-200 bg-rose-50 text-rose-900',
)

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
  <section class="space-y-7 lg:space-y-9">
    <article class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="h-1 w-full" style="background: var(--color-brand)"></div>

      <div class="grid gap-6 p-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.85fr)] lg:p-7">
        <div class="space-y-5">
          <RouterLink
            :to="{ name: 'shipments-list' }"
            class="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 underline decoration-slate-300 underline-offset-4 transition hover:text-slate-900"
          >
            Back to shipments
          </RouterLink>

          <div class="space-y-4">
            <p
              class="text-xs font-semibold uppercase tracking-[0.2em]"
              style="color: var(--color-brand-strong)"
            >
              Shipment detail workspace
            </p>

            <div class="space-y-2">
              <h2 class="text-2xl text-slate-900 sm:text-3xl lg:text-[2.35rem]">
                {{ shipmentTitle }}
              </h2>
              <p class="max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                {{ shipmentSupportingCopy }}
              </p>
            </div>
          </div>

          <div
            v-if="selectedShipment"
            class="flex flex-wrap gap-3 text-sm text-slate-600"
          >
            <div class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
              <span class="font-semibold text-slate-900">{{ selectedShipment.id }}</span>
              <span>Seeded record</span>
            </div>
            <div class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
              <span class="font-semibold text-slate-900">{{ selectedShipment.vehicleType }}</span>
              <span>Vehicle fit</span>
            </div>
            <div class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
              <span class="font-semibold text-slate-900 capitalize">
                {{ selectedShipment.assignmentStatus }}
              </span>
              <span>Assignment status</span>
            </div>
          </div>

          <article
            v-if="selectedShipment"
            class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <div class="border-b border-slate-200 bg-slate-50 px-5 py-4 lg:px-6">
              <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Assignment workspace
              </p>
              <h3 class="mt-2 text-xl font-semibold text-slate-900">Assign or reassign transporter</h3>
              <p class="mt-2 text-sm leading-6 text-slate-600">
                {{ assignmentWorkspaceCopy }}
              </p>
            </div>

            <div class="grid gap-5 p-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:p-6">
              <div
                class="rounded-xl border border-slate-200 p-4 shadow-sm"
                style="background: linear-gradient(180deg, var(--color-surface) 0%, var(--color-surface-muted) 100%)"
              >
                <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Current assignment
                </p>
                <p class="mt-2 text-lg font-semibold text-slate-900">{{ assignmentDetails }}</p>
                <p class="mt-2 text-sm leading-6 text-slate-600">
                  {{ assignmentSupportingText }}
                </p>
              </div>

              <form class="space-y-5" @submit.prevent="handleAssignmentSubmit">
                <div class="space-y-2">
                  <label for="transporter-id" class="block text-sm font-medium text-slate-900">
                    Transporter selection
                  </label>
                  <select
                    id="transporter-id"
                    v-model="selectedTransporterId"
                    aria-describedby="transporter-id-help"
                    class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    <option value="">Select a transporter</option>
                    <option
                      v-for="transporter in transporters"
                      :key="transporter.id"
                      :value="transporter.id"
                      :disabled="!isTransporterSelectable(transporter)"
                    >
                      {{ getTransporterOptionLabel(transporter) }}
                    </option>
                  </select>
                  <p id="transporter-id-help" class="text-sm leading-6 text-slate-600">
                    Choose from the seeded roster. Unavailable transporters stay visible but cannot
                    be selected. Submitting without a selection shows a validation message before
                    assignment runs.
                  </p>
                </div>

                <button
                  type="submit"
                  class="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                  :disabled="isAssigning"
                >
                  {{ assignmentButtonLabel }}
                </button>

                <div
                  v-if="assignmentFeedbackMessage"
                  class="rounded-xl border px-4 py-3 text-sm shadow-sm"
                  :class="assignmentFeedbackPanelClasses"
                  :role="assignmentFeedbackType === 'success' ? 'status' : 'alert'"
                  :aria-live="assignmentFeedbackType === 'success' ? 'polite' : 'assertive'"
                  aria-atomic="true"
                >
                  {{ assignmentFeedbackMessage }}
                </div>
              </form>
            </div>
          </article>
        </div>

        <aside
          class="rounded-xl border border-slate-200 p-5 shadow-sm"
          style="background: linear-gradient(180deg, var(--color-surface) 0%, var(--color-surface-muted) 100%)"
        >
          <template v-if="selectedShipment">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Dispatch snapshot
            </p>

            <div class="mt-5 space-y-5">
              <div class="flex flex-wrap gap-2">
                <span
                  class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold"
                  :class="transportStatusBadgeClasses"
                >
                  {{ selectedShipment.transportStatus }}
                </span>
                <span
                  class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize"
                  :class="assignmentStatusBadgeClasses"
                >
                  {{ selectedShipment.assignmentStatus }}
                </span>
              </div>

              <dl class="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <div class="rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                  <dt class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Route lane
                  </dt>
                  <dd class="mt-2 text-sm font-semibold text-slate-900">
                    {{ selectedShipment.origin }} to {{ selectedShipment.destination }}
                  </dd>
                  <p class="mt-1 text-sm text-slate-600">{{ selectedShipment.route }}</p>
                </div>

                <div class="rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                  <dt class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Assignment pulse
                  </dt>
                  <dd class="mt-2 text-sm font-semibold text-slate-900">
                    {{ assignmentSupportingText }}
                  </dd>
                </div>
              </dl>
            </div>
          </template>

          <template v-else-if="showLoadingState">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Workspace status
            </p>
            <p class="mt-4 text-lg font-semibold text-slate-900">Preparing shipment detail.</p>
            <p class="mt-2 text-sm leading-6 text-slate-600">
              Loading the route, assignment record, and transporter roster for this shipment.
            </p>
          </template>

          <template v-else-if="showNotFoundState || showFallbackNotFoundState">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
              Lookup result
            </p>
            <p class="mt-4 text-lg font-semibold text-slate-900">Unknown shipment reference.</p>
            <p class="mt-2 text-sm leading-6 text-slate-600">
              Shipment <span class="font-semibold text-slate-900">{{ id }}</span> does not exist in
              the seeded dataset available to this workspace.
            </p>
          </template>

          <template v-else-if="showErrorState">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-rose-700">
              Workspace status
            </p>
            <p class="mt-4 text-lg font-semibold text-slate-900">Shipment record unavailable.</p>
            <p class="mt-2 text-sm leading-6 text-slate-600">
              The detail view could not finish loading. Retry the request after reviewing the
              message below.
            </p>
          </template>
        </aside>
      </div>
    </article>

    <div
      v-if="showLoadingState"
      class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div class="h-1 w-full" style="background: var(--color-brand)"></div>

      <div class="grid gap-6 px-5 py-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:px-7">
        <div class="space-y-3">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Loading shipment workspace
          </p>
          <h3 class="text-xl font-semibold text-slate-900">Gathering the latest shipment record.</h3>
          <p class="text-sm leading-6 text-slate-600">
            Fetching route context, assignment data, and transporter options so this workspace can
            render cleanly.
          </p>
        </div>

        <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div class="animate-pulse space-y-4" aria-hidden="true">
            <div class="h-4 w-32 rounded-full bg-slate-200"></div>
            <div class="grid gap-3 sm:grid-cols-2">
              <div class="h-24 rounded-xl bg-white"></div>
              <div class="h-24 rounded-xl bg-white"></div>
            </div>
            <div class="h-36 rounded-xl bg-white"></div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-else-if="showNotFoundState || showFallbackNotFoundState"
      class="overflow-hidden rounded-xl border border-amber-200 bg-white shadow-sm"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div class="grid gap-5 px-5 py-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.75fr)] lg:px-7">
        <div class="space-y-3">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
            Shipment not found
          </p>
          <h3 class="text-xl font-semibold text-slate-900">No shipment matches {{ id }}.</h3>
          <p class="max-w-2xl text-sm leading-6 text-slate-600">
            This workspace only shows seeded shipment records. The requested identifier is not
            available here.
          </p>
          <div>
            <RouterLink
              :to="{ name: 'shipments-list' }"
              class="inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-100"
            >
              Back to shipment list
            </RouterLink>
          </div>
        </div>

        <aside class="rounded-xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
            What this means
          </p>
          <dl class="mt-4 space-y-3 text-sm leading-6 text-amber-900">
            <div>
              <dt class="font-semibold">Visible ID mismatch</dt>
              <dd class="mt-1">The route parameter is valid, but it does not match any seeded shipment.</dd>
            </div>
            <div>
              <dt class="font-semibold">Recommended next step</dt>
              <dd class="mt-1">Return to the dashboard and open a shipment from the existing board list.</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>

    <div
      v-else-if="showErrorState"
      class="overflow-hidden rounded-xl border border-rose-200 bg-white shadow-sm"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div class="grid gap-5 px-5 py-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.75fr)] lg:px-7">
        <div class="space-y-3">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-rose-700">
            Shipment feed issue
          </p>
          <h3 class="text-xl font-semibold text-slate-900">Unable to load this shipment.</h3>
          <p class="max-w-2xl text-sm leading-6 text-slate-600">{{ errorMessage }}</p>
          <div>
            <button
              type="button"
              class="inline-flex min-h-11 items-center justify-center rounded-md border border-rose-300 px-4 py-2 text-sm font-medium text-rose-900 transition hover:bg-rose-100"
              @click="loadShipmentDetail(id)"
            >
              Try again
            </button>
          </div>
        </div>

        <aside class="rounded-xl border border-rose-200 bg-rose-50 p-4 shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-rose-700">
            Recovery guidance
          </p>
          <p class="mt-4 text-sm leading-6 text-rose-900">
            Retrying requests the same shipment again through the existing loading flow.
          </p>
        </aside>
      </div>
    </div>

      <div v-else-if="selectedShipment" class="space-y-5">
      <div class="space-y-5">
        <div class="grid gap-4 sm:grid-cols-2">
          <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Route</p>
            <p class="mt-3 text-xl font-semibold text-slate-900">
              {{ selectedShipment.origin }} to {{ selectedShipment.destination }}
            </p>
            <p class="mt-2 text-sm leading-6 text-slate-600">{{ selectedShipment.route }}</p>
          </article>

          <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Vehicle type
            </p>
            <p class="mt-3 text-xl font-semibold text-slate-900">
              {{ selectedShipment.vehicleType }}
            </p>
            <p class="mt-2 text-sm leading-6 text-slate-600">
              The shipment requirement stays visible here for quick transporter-fit review.
            </p>
          </article>

          <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Transport status
            </p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <span
                class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold"
                :class="transportStatusBadgeClasses"
              >
                {{ selectedShipment.transportStatus }}
              </span>
            </div>
            <p class="mt-3 text-sm leading-6 text-slate-600">{{ transportSupportingText }}</p>
          </article>

          <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Assignment state
            </p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <span
                class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize"
                :class="assignmentStatusBadgeClasses"
              >
                {{ selectedShipment.assignmentStatus }}
              </span>
            </div>
            <p class="mt-3 text-sm leading-6 text-slate-600">
              {{ assignmentSupportingText }}
            </p>
          </article>
        </div>

          <article class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div class="border-b border-slate-200 bg-slate-50 px-5 py-4 lg:px-6">
              <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Operational brief
              </p>
              <h3 class="mt-2 text-xl font-semibold text-slate-900">Dispatch readiness summary</h3>
            </div>

            <div class="grid gap-6 p-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(17rem,0.9fr)] lg:p-6">
              <div class="space-y-5">
                <div>
                  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Dispatch note
                  </p>
                  <p class="mt-2 text-sm leading-6 text-slate-600">{{ selectedShipment.route }}</p>
                </div>

                <p class="text-sm leading-7 text-slate-600">
                  Keep route, vehicle fit, and assignment action aligned before dispatch.
                </p>
              </div>

            <dl class="grid gap-3">
              <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <dt class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Shipment ID
                </dt>
                <dd class="mt-2 text-sm font-semibold text-slate-900">{{ selectedShipment.id }}</dd>
              </div>

              <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <dt class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Vehicle requirement
                </dt>
                <dd class="mt-2 text-sm font-semibold text-slate-900">
                  {{ selectedShipment.vehicleType }}
                </dd>
              </div>

                <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <dt class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Transport pulse
                  </dt>
                  <dd class="mt-2 text-sm font-semibold text-slate-900">{{ transportSupportingText }}</dd>
                </div>
              </dl>
            </div>
        </article>
      </div>

    </div>
  </section>
</template>
