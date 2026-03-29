<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, onMounted } from 'vue'

import { useShipmentStore } from '@/stores/shipmentStore'
import type { AssignmentStatus, Shipment, TransportStatus } from '@/types/shipment'

const shipmentStore = useShipmentStore()
const { shipments, isLoadingShipments, errorMessage } = storeToRefs(shipmentStore)

const assignmentStatusClasses: Record<AssignmentStatus, string> = {
  assigned: 'bg-emerald-100 text-emerald-800 ring-1 ring-inset ring-emerald-200',
  unassigned: 'bg-amber-100 text-amber-800 ring-1 ring-inset ring-amber-200',
}

const transportStatusClasses: Record<TransportStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800 ring-1 ring-inset ring-amber-200',
  'In Transit': 'bg-sky-100 text-sky-800 ring-1 ring-inset ring-sky-200',
  Delivered: 'bg-emerald-100 text-emerald-800 ring-1 ring-inset ring-emerald-200',
}

const transportStatusAccentClasses: Record<TransportStatus, string> = {
  Pending: 'bg-amber-500',
  'In Transit': 'bg-sky-500',
  Delivered: 'bg-emerald-500',
}

const hasShipments = computed(() => shipments.value.length > 0)
const isInitialLoading = computed(() => isLoadingShipments.value && !hasShipments.value)
const showErrorState = computed(() => Boolean(errorMessage.value) && !hasShipments.value)
const showEmptyState = computed(
  () => !isLoadingShipments.value && !errorMessage.value && !hasShipments.value,
)

const shipmentCounts = computed(() => {
  const counts = {
    total: shipments.value.length,
    assigned: 0,
    unassigned: 0,
    pending: 0,
    inTransit: 0,
    delivered: 0,
  }

  for (const shipment of shipments.value) {
    if (shipment.assignmentStatus === 'assigned') {
      counts.assigned += 1
    } else {
      counts.unassigned += 1
    }

    if (shipment.transportStatus === 'Pending') {
      counts.pending += 1
    } else if (shipment.transportStatus === 'In Transit') {
      counts.inTransit += 1
    } else {
      counts.delivered += 1
    }
  }

  return counts
})

const totalShipments = computed(() => shipmentCounts.value.total)
const assignedShipments = computed(() => shipmentCounts.value.assigned)
const unassignedShipments = computed(() => shipmentCounts.value.unassigned)
const pendingShipments = computed(() => shipmentCounts.value.pending)
const inTransitShipments = computed(() => shipmentCounts.value.inTransit)
const deliveredShipments = computed(() => shipmentCounts.value.delivered)
const assignmentCoverage = computed(() =>
  totalShipments.value === 0 ? 0 : Math.round((assignedShipments.value / totalShipments.value) * 100),
)
const liveProgressCount = computed(() => inTransitShipments.value + deliveredShipments.value)
const progressSnapshot = computed(() => [
  {
    label: 'Pending',
    count: pendingShipments.value,
    accentClass: transportStatusAccentClasses.Pending,
  },
  {
    label: 'In Transit',
    count: inTransitShipments.value,
    accentClass: transportStatusAccentClasses['In Transit'],
  },
  {
    label: 'Delivered',
    count: deliveredShipments.value,
    accentClass: transportStatusAccentClasses.Delivered,
  },
])

const loadShipments = async () => {
  try {
    await shipmentStore.loadShipments()
  } catch {
    // Store state already captures the user-facing error branch.
  }
}

onMounted(() => {
  void loadShipments()
})

const getAssignmentStatusClasses = (status: AssignmentStatus) => assignmentStatusClasses[status]

const getTransportStatusClasses = (status: TransportStatus) => transportStatusClasses[status]

const getAssignmentSupportingText = (shipment: Shipment) => {
  if (shipment.assignmentStatus === 'assigned') {
    return shipment.assignedTransporterId
      ? `Assigned to transporter ${shipment.assignedTransporterId}`
      : 'Assignment recorded in the shipment store.'
  }

  return 'Needs transporter assignment'
}

const getTransportSupportingText = (status: TransportStatus) => {
  if (status === 'Pending') {
    return 'Awaiting departure'
  }

  if (status === 'In Transit') {
    return 'Moving through the route'
  }

  return 'Arrival confirmed'
}

const getProgressPercent = (count: number) => {
  if (totalShipments.value === 0) {
    return 0
  }

  return Math.round((count / totalShipments.value) * 100)
}
</script>

<template>
  <section class="space-y-7 lg:space-y-9">
    <article class="isometric-hero overflow-hidden rounded-xl border border-slate-200 shadow-sm">
      <div class="h-1 w-full" style="background: var(--color-brand)"></div>

      <div class="isometric-hero__content grid gap-7 p-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:p-7">
        <div class="space-y-5">
          <div class="space-y-3">
            <p
              class="isometric-hero__eyebrow text-xs font-semibold uppercase tracking-[0.2em]"
            >
              Shipment dashboard
            </p>
            <h2 class="isometric-hero__title text-2xl sm:text-3xl lg:text-[2.6rem]">
              Operational visibility across assignments, routes, and live shipment progress.
            </h2>
            <p class="isometric-hero__copy max-w-3xl text-sm leading-7 sm:text-base">
              Review the seeded shipment board, spot assignment gaps quickly, and open any
              shipment record for routing and transporter details without leaving this workspace.
            </p>
          </div>

          <div
            v-if="hasShipments"
            class="flex flex-wrap gap-3 text-sm"
          >
            <div class="isometric-hero__chip inline-flex items-center gap-2 rounded-full px-3 py-1.5">
              <span class="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
              <span>{{ assignedShipments }} assigned</span>
            </div>
            <div class="isometric-hero__chip inline-flex items-center gap-2 rounded-full px-3 py-1.5">
              <span class="h-2.5 w-2.5 rounded-full bg-amber-500"></span>
              <span>{{ unassignedShipments }} awaiting assignment</span>
            </div>
            <div class="isometric-hero__chip inline-flex items-center gap-2 rounded-full px-3 py-1.5">
              <span class="h-2.5 w-2.5 rounded-full bg-sky-500"></span>
              <span>{{ liveProgressCount }} active or completed movements</span>
            </div>
          </div>

          <p
            v-else
            class="isometric-hero__copy text-sm leading-6"
          >
            Summary metrics will appear here once seeded shipment data has been loaded into the
            dashboard.
          </p>
        </div>

        <aside class="isometric-hero__stage">
          <div class="isometric-hero__grid" :class="{ 'isometric-hero__grid--idle': !hasShipments }">
            <article class="isometric-card isometric-card--primary" style="--float-delay: 0s">
              <p class="isometric-card__eyebrow">Visible shipments</p>
              <p class="isometric-card__value">{{ hasShipments ? totalShipments : '—' }}</p>
              <p class="isometric-card__copy">
                {{ hasShipments ? 'Current seeded records visible in one control surface.' : 'Shipment data is still loading into the hero grid.' }}
              </p>
            </article>

            <article class="isometric-card isometric-card--accent" style="--float-delay: 0.45s">
              <p class="isometric-card__eyebrow">Coverage</p>
              <p class="isometric-card__value">{{ hasShipments ? `${assignmentCoverage}%` : '—' }}</p>
              <p class="isometric-card__copy">
                {{ hasShipments ? `${assignedShipments} linked / ${unassignedShipments} pending` : 'Coverage will appear after the shipment feed is ready.' }}
              </p>
            </article>

            <article class="isometric-card isometric-card--compact" style="--float-delay: 0.9s">
              <p class="isometric-card__eyebrow">Active lanes</p>
              <p class="isometric-card__value">{{ hasShipments ? liveProgressCount : '—' }}</p>
              <p class="isometric-card__copy">
                {{ hasShipments ? 'In transit plus delivered records.' : 'Movement totals are waiting for live counts.' }}
              </p>
            </article>

            <article class="isometric-card isometric-card--progress" style="--float-delay: 1.3s">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="isometric-card__eyebrow">Movement mix</p>
                  <p class="isometric-card__copy">Shows how the board is distributed across pending, active, and delivered states.</p>
                </div>
                <span class="isometric-card__meta">{{ hasShipments ? `${deliveredShipments}/${totalShipments}` : 'Idle' }}</span>
              </div>

              <div class="mt-4 space-y-3">
                <div
                  v-for="status in progressSnapshot"
                  :key="status.label"
                  class="space-y-1.5"
                >
                  <div class="flex items-center justify-between text-xs font-medium uppercase tracking-[0.16em] text-white/70">
                    <span>{{ status.label }}</span>
                    <span class="text-white">{{ status.count }}</span>
                  </div>
                  <div
                    class="h-2 overflow-hidden rounded-full bg-white/10"
                    role="progressbar"
                    :aria-label="`${status.label} shipment share`"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    :aria-valuenow="getProgressPercent(status.count)"
                    :aria-valuetext="`${status.count} of ${totalShipments} shipments are ${status.label.toLowerCase()}`"
                  >
                    <div
                      class="h-full rounded-full"
                      :class="status.accentClass"
                      aria-hidden="true"
                      :style="{
                        width: `${getProgressPercent(status.count)}%`,
                      }"
                    ></div>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </aside>
      </div>
    </article>

    <div
      v-if="hasShipments"
      class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Total shipments
        </p>
        <p class="mt-3 text-3xl font-semibold text-slate-900">{{ totalShipments }}</p>
        <p class="mt-2 text-sm text-slate-600">All seeded shipment records currently in the board.</p>
      </article>

      <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Assigned
        </p>
        <p class="mt-3 text-3xl font-semibold text-slate-900">{{ assignedShipments }}</p>
        <p class="mt-2 text-sm text-slate-600">
          Shipment records already linked to a transporter assignment.
        </p>
      </article>

      <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Unassigned
        </p>
        <p class="mt-3 text-3xl font-semibold text-slate-900">{{ unassignedShipments }}</p>
        <p class="mt-2 text-sm text-slate-600">
          Shipment records still waiting for transporter selection.
        </p>
      </article>

      <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Progress snapshot
            </p>
            <p class="mt-3 text-3xl font-semibold text-slate-900">{{ liveProgressCount }}</p>
          </div>
          <div
            class="rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]"
            style="border-color: var(--color-brand-alpha-strong); color: var(--color-brand-strong); background: var(--color-brand-alpha-soft)"
          >
            Live board
          </div>
        </div>

        <div class="mt-4 space-y-3">
          <div
            v-for="status in progressSnapshot"
            :key="status.label"
            class="space-y-1.5"
          >
            <div class="flex items-center justify-between text-sm text-slate-600">
              <span>{{ status.label }}</span>
              <span class="font-semibold text-slate-900">{{ status.count }}</span>
            </div>
            <div
              class="h-2 overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              :aria-label="`${status.label} shipment share`"
              aria-valuemin="0"
              aria-valuemax="100"
              :aria-valuenow="getProgressPercent(status.count)"
              :aria-valuetext="`${status.count} of ${totalShipments} shipments are ${status.label.toLowerCase()}`"
            >
              <div
                class="h-full rounded-full"
                :class="status.accentClass"
                aria-hidden="true"
                :style="{
                  width: `${getProgressPercent(status.count)}%`,
                }"
              ></div>
            </div>
          </div>
        </div>
      </article>
    </div>

    <div
      v-if="isInitialLoading"
      class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div class="h-1 w-full" style="background: var(--color-brand)"></div>
      <div class="grid gap-6 px-5 py-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:px-7">
        <div class="space-y-3">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Loading shipment board
          </p>
          <h3 class="text-xl font-semibold text-slate-900">Preparing the latest shipment records.</h3>
          <p class="text-sm leading-6 text-slate-600">
            Fetching seeded routes, assignment states, and transport progress so the dashboard can
            render the current operational board.
          </p>
        </div>

        <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div class="animate-pulse space-y-4" aria-hidden="true">
            <div class="h-4 w-32 rounded-full bg-slate-200"></div>
            <div class="grid gap-3 sm:grid-cols-2">
              <div class="h-24 rounded-xl bg-white"></div>
              <div class="h-24 rounded-xl bg-white"></div>
            </div>
            <div class="h-28 rounded-xl bg-white"></div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-else-if="showErrorState"
      class="overflow-hidden rounded-xl border border-rose-200 bg-rose-50 shadow-sm"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div class="grid gap-5 px-5 py-8 text-center lg:px-7">
        <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-rose-200 bg-white/80">
          <span class="h-3 w-3 rounded-full bg-rose-500"></span>
        </div>
        <div class="space-y-2">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-rose-700">
            Shipment feed unavailable
          </p>
          <p class="text-xl font-semibold text-rose-950">Unable to load shipments.</p>
          <p class="mx-auto max-w-xl text-sm leading-6 text-rose-800">{{ errorMessage }}</p>
        </div>
        <div>
          <button
            type="button"
            class="inline-flex min-h-11 items-center justify-center rounded-md border border-rose-300 px-4 py-2 text-sm font-medium text-rose-900 transition hover:bg-rose-100"
            @click="loadShipments"
          >
            Try again
          </button>
        </div>
      </div>
    </div>

    <div
      v-else-if="showEmptyState"
      class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <div class="h-1 w-full" style="background: var(--color-brand)"></div>
      <div class="grid gap-5 px-5 py-8 text-center lg:px-7">
        <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-slate-50">
          <span class="h-3 w-3 rounded-full" style="background: var(--color-brand)"></span>
        </div>
        <div class="space-y-2">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Shipment board empty
          </p>
          <p class="text-xl font-semibold text-slate-900">No shipments available.</p>
          <p class="mx-auto max-w-xl text-sm leading-6 text-slate-600">
            Seeded shipment records will appear here once the list is loaded into the dashboard.
          </p>
        </div>
      </div>
    </div>

    <div v-else class="space-y-4">
      <div
        v-if="errorMessage"
        class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-sm"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        {{ errorMessage }}
      </div>

      <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="border-b border-slate-200 bg-slate-50 px-5 py-4 lg:px-6">
          <div class="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Shipment board
              </p>
              <h3 class="mt-2 text-xl font-semibold text-slate-900">Assignment and movement overview</h3>
            </div>
          </div>
        </div>

        <div class="hidden md:block">
          <table class="min-w-full border-separate border-spacing-0">
            <thead>
              <tr class="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                <th scope="col" class="px-5 py-3.5 lg:px-6">Shipment</th>
                <th scope="col" class="px-5 py-3.5 lg:px-6">Route</th>
                <th scope="col" class="px-5 py-3.5 lg:px-6">Vehicle</th>
                <th scope="col" class="px-5 py-3.5 lg:px-6">Progress</th>
                <th scope="col" class="px-5 py-3.5 lg:px-6">Assignment</th>
                <th scope="col" class="px-5 py-3.5 text-right lg:px-6">Detail</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="shipment in shipments"
                :key="shipment.id"
                class="border-t border-slate-200 align-top"
              >
                <td class="px-5 py-4 lg:px-6">
                  <div class="space-y-1">
                    <p class="text-sm font-semibold text-slate-900">{{ shipment.id }}</p>
                    <p class="text-sm text-slate-600">Seeded shipment record</p>
                  </div>
                </td>

                <td class="px-5 py-4 lg:px-6">
                  <div class="space-y-2">
                    <p class="text-sm font-semibold text-slate-900">
                      {{ shipment.origin }} to {{ shipment.destination }}
                    </p>
                    <p class="text-sm text-slate-600">{{ shipment.route }}</p>
                  </div>
                </td>

                <td class="px-5 py-4 lg:px-6">
                  <div class="space-y-1">
                    <p class="text-sm font-semibold text-slate-900">{{ shipment.vehicleType }}</p>
                    <p class="text-sm text-slate-600">Vehicle requirement</p>
                  </div>
                </td>

                <td class="px-5 py-4 lg:px-6">
                  <div class="space-y-2.5">
                    <span
                      class="inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold"
                      :class="getTransportStatusClasses(shipment.transportStatus)"
                    >
                      {{ shipment.transportStatus }}
                    </span>
                    <p class="text-sm text-slate-600">
                      {{ getTransportSupportingText(shipment.transportStatus) }}
                    </p>
                  </div>
                </td>

                <td class="px-5 py-4 lg:px-6">
                  <div class="space-y-2.5">
                    <span
                      class="inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold capitalize"
                      :class="getAssignmentStatusClasses(shipment.assignmentStatus)"
                    >
                      {{ shipment.assignmentStatus }}
                    </span>
                    <p class="text-sm text-slate-600">
                      {{ getAssignmentSupportingText(shipment) }}
                    </p>
                  </div>
                </td>

                <td class="px-5 py-4 text-right lg:px-6">
                  <RouterLink
                    :to="{ name: 'shipment-detail', params: { id: shipment.id } }"
                    class="inline-flex min-h-11 min-w-36 items-center justify-center whitespace-nowrap rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-900 transition hover:bg-slate-100 lg:px-3.5 lg:text-sm"
                  >
                    Open details
                  </RouterLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <ul class="grid gap-4 p-4 md:hidden">
          <li
            v-for="shipment in shipments"
            :key="shipment.id"
            class="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm"
          >
            <article class="space-y-4">
              <div class="flex items-start justify-between gap-3">
                <div class="space-y-1">
                  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    {{ shipment.id }}
                  </p>
                  <h3 class="text-lg font-semibold text-slate-900">
                    {{ shipment.origin }} to {{ shipment.destination }}
                  </h3>
                  <p class="text-sm text-slate-600">{{ shipment.route }}</p>
                </div>

                <span
                  class="inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold"
                  :class="getTransportStatusClasses(shipment.transportStatus)"
                >
                  {{ shipment.transportStatus }}
                </span>
              </div>

              <div class="flex flex-wrap gap-2">
                <span
                  class="inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold capitalize"
                  :class="getAssignmentStatusClasses(shipment.assignmentStatus)"
                >
                  {{ shipment.assignmentStatus }}
                </span>
                <span class="inline-flex rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600">
                  {{ shipment.vehicleType }}
                </span>
              </div>

              <dl class="grid gap-3 text-sm sm:grid-cols-2">
                <div class="rounded-lg border border-slate-200 bg-white p-3">
                  <dt class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Progress
                  </dt>
                  <dd class="mt-2 text-sm text-slate-900">
                    {{ getTransportSupportingText(shipment.transportStatus) }}
                  </dd>
                </div>
                <div class="rounded-lg border border-slate-200 bg-white p-3">
                  <dt class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Assignment
                  </dt>
                  <dd class="mt-2 text-sm text-slate-900">
                    {{ getAssignmentSupportingText(shipment) }}
                  </dd>
                </div>
              </dl>

              <RouterLink
                :to="{ name: 'shipment-detail', params: { id: shipment.id } }"
                class="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-100"
              >
                Review shipment details
              </RouterLink>
            </article>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
