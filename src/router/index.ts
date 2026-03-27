import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'shipments-list',
    component: () => import('@/pages/ShipmentsListPage.vue'),
  },
  {
    path: '/shipments/:id',
    name: 'shipment-detail',
    component: () => import('@/pages/ShipmentDetailPage.vue'),
    props: true,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
