import { createRouter, createWebHistory } from 'vue-router';
import Home from '../pages/HomePage.vue';
import ClientRecovery from '../pages/ClientRecoveryPage.vue';
import DriverDashboard from '../pages/DriverDashboard.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home,
    },
    {
      path: '/client-recovery',
      name: 'client-recovery',
      component: ClientRecovery,
    },
    {
      path: '/driver-dashboard',
      name: 'driver-dashboard',
      component: DriverDashboard,
    },
  ],
});

export default router;
