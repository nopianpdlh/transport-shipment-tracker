<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

import { useShipmentStore } from '@/stores/shipmentStore'

const shipmentStore = useShipmentStore()

onMounted(() => {
  shipmentStore.startRealtimeShipmentUpdates()
})

onUnmounted(() => {
  shipmentStore.stopRealtimeShipmentUpdates()
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900">
    <header class="border-b border-slate-200 bg-white">
      <div class="mx-auto max-w-4xl px-4 py-4">
        <h1 class="text-lg font-semibold">Transport Shipment Tracker</h1>
      </div>
    </header>
    <main class="mx-auto max-w-4xl px-4 py-6">
      <RouterView />
    </main>
  </div>
</template>
