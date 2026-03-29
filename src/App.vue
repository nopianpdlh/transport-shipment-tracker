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
  <div class="app-shell">
    <header class="app-shell__header">
      <div class="app-shell__header-inner">
        <RouterLink
          :to="{ name: 'shipments-list' }"
          class="brand-lockup"
          aria-label="Go to the shipment dashboard home"
        >
          <span class="brand-logo-frame">
            <img
              class="brand-logo"
              src="/logo-only-jeje.png"
              alt="Jeje Harapan Transindo logo"
            />
          </span>

          <span class="brand-copy">
            <span class="brand-eyebrow">Jeje Harapan-inspired workspace</span>
            <span class="brand-title">Shipment Control Center</span>
            <span class="brand-subtitle">
              Operational visibility for seeded routes, transporter assignments, and realtime
              delivery progress.
            </span>
          </span>
        </RouterLink>

        <div class="shell-status" aria-label="Realtime system status">
          <p class="shell-status__label">
            <span class="shell-status__dot" aria-hidden="true"></span>
            Realtime monitoring active
          </p>
          <p class="shell-status__meta">
            Deterministic shipment updates continue while this workspace is open.
          </p>
        </div>
      </div>
    </header>

    <main class="app-shell__main">
      <div class="app-surface">
        <div class="app-surface__intro">
          <p class="app-surface__eyebrow">Operational dashboard</p>
          <p class="app-surface__copy">
            Review assignments, shipment status changes, and shipment records from one trusted
            workspace.
          </p>
        </div>

        <div class="app-surface__content">
          <RouterView />
        </div>
      </div>
    </main>
  </div>
</template>
