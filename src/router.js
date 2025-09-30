import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from './views/Dashboard.vue'
import ImportGuests from './views/ImportGuests.vue'
import BlastWhatsapp from './views/BlastWhatsapp.vue'

const routes = [
  { path: '/', component: Dashboard },
  { path: '/import', component: ImportGuests },
  { path: '/blast', component: BlastWhatsapp }
]

export default createRouter({
  history: createWebHistory(),
  routes
})