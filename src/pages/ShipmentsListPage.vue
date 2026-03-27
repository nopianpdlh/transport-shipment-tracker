<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, onMounted } from 'vue'

import { useShipmentStore } from '@/stores/shipmentStore'

const shipmentStore = useShipmentStore()
const { shipments, isLoadingShipments, errorMessage } = storeToRefs(shipmentStore)

const hasShipments = computed(() => shipments.value.length > 0)
const isInitialLoading = computed(() => isLoadingShipments.value && !hasShipments.value)
const showErrorState = computed(() => Boolean(errorMessage.value) && !hasShipments.value)
const showEmptyState = computed(
  () => !isLoadingShipments.value && !errorMessage.value && !hasShipments.value,
)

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
</script>

<template>
  <section class="space-y-6">
    <div class="space-y-2">
      <h2 class="text-xl font-semibold text-slate-900">Shipments</h2>
      <p class="text-sm text-slate-600">
        Track current shipment assignments and open a shipment to review its details.
      </p>
    </div>

    <div
      v-if="isInitialLoading"
      class="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center shadow-sm"
    >
      <p class="text-sm font-medium text-slate-900">Loading shipments...</p>
      <p class="mt-2 text-sm text-slate-600">Fetching the latest seeded shipment data.</p>
    </div>

    <div
      v-else-if="showErrorState"
      class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-10 text-center shadow-sm"
    >
      <p class="text-sm font-medium text-rose-900">Unable to load shipments.</p>
      <p class="mt-2 text-sm text-rose-700">{{ errorMessage }}</p>
      <button
        type="button"
        class="mt-4 inline-flex items-center justify-center rounded-md border border-rose-300 px-4 py-2 text-sm font-medium text-rose-900 transition hover:bg-rose-100"
        @click="loadShipments"
      >
        Try again
      </button>
    </div>

    <div
      v-else-if="showEmptyState"
      class="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center shadow-sm"
    >
      <p class="text-sm font-medium text-slate-900">No shipments available.</p>
      <p class="mt-2 text-sm text-slate-600">Seeded shipment records will appear here once loaded.</p>
    </div>

    <div v-else class="space-y-4">
      <div
        v-if="errorMessage"
        class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      >
        {{ errorMessage }}
      </div>

      <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="hidden grid-cols-[1fr_1fr_1fr_auto_auto] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 md:grid">
          <span>Shipment ID</span>
          <span>Origin</span>
          <span>Destination</span>
          <span>Assignment</span>
          <span class="text-right">Details</span>
        </div>

        <ul class="divide-y divide-slate-200">
          <li
            v-for="shipment in shipments"
            :key="shipment.id"
            class="px-4 py-4 md:px-5"
          >
            <div class="space-y-4 md:hidden">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <p class="text-sm font-semibold text-slate-900">{{ shipment.id }}</p>
                  <p class="mt-1 text-sm text-slate-600">
                    {{ shipment.origin }} to {{ shipment.destination }}
                  </p>
                </div>
                <span
                  class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium"
                  :class="
                    shipment.assignmentStatus === 'assigned'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  "
                >
                  {{ shipment.assignmentStatus }}
                </span>
              </div>

              <dl class="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                <div>
                  <dt class="text-xs font-semibold uppercase tracking-wide text-slate-500">Origin</dt>
                  <dd class="mt-1 text-slate-900">{{ shipment.origin }}</dd>
                </div>
                <div>
                  <dt class="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Destination
                  </dt>
                  <dd class="mt-1 text-slate-900">{{ shipment.destination }}</dd>
                </div>
                <div>
                  <dt class="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Assignment status
                  </dt>
                  <dd class="mt-1 text-slate-900">{{ shipment.assignmentStatus }}</dd>
                </div>
              </dl>

              <RouterLink
                :to="{ name: 'shipment-detail', params: { id: shipment.id } }"
                class="inline-flex items-center text-sm font-medium text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:text-slate-700"
              >
                View details
              </RouterLink>
            </div>

            <div class="hidden items-center gap-4 md:grid md:grid-cols-[1fr_1fr_1fr_auto_auto]">
              <p class="text-sm font-semibold text-slate-900">{{ shipment.id }}</p>
              <p class="text-sm text-slate-700">{{ shipment.origin }}</p>
              <p class="text-sm text-slate-700">{{ shipment.destination }}</p>
              <span
                class="inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-medium"
                :class="
                  shipment.assignmentStatus === 'assigned'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                "
              >
                {{ shipment.assignmentStatus }}
              </span>
              <div class="flex items-center justify-end">
                <RouterLink
                  :to="{ name: 'shipment-detail', params: { id: shipment.id } }"
                  class="inline-flex items-center rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-100"
                >
                  View details
                </RouterLink>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
