import { createRouter, createWebHashHistory } from 'vue-router'
import CatalogView from '../views/CatalogView.vue'
import HardcorePlansView from '../views/HardcorePlansView.vue'
import MyWorkoutView from '../views/MyWorkoutView.vue'
import AnalyticsView from '../views/AnalyticsView.vue'
import LoginView from '../views/LoginView.vue'
export default createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: CatalogView },
    { path: '/planes', component: HardcorePlansView },
    { path: '/rutina', component: MyWorkoutView },
    { path: '/progreso', component: AnalyticsView },
    { path: '/acceso', component: LoginView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
