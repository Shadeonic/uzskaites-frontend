import { createRouter, createWebHistory } from 'vue-router'

import LoginPage from '../views/LoginPage.vue'
import BoardPage from '../views/BoardPage.vue'
import TicketPage from '../views/TicketPage.vue'
import SearchPage from '../views/SearchPage.vue'

// adrese : ko dot ptetī. tā ka tas ir spa, tad router parvalda, ko paradit. js parada
const router = createRouter({
  history: createWebHistory(),   // Vite's dev server returns index.html for any URL, so /board still works on refresh
  routes: [
    { path: '/', redirect: '/board' },
    { path: '/login', component: LoginPage },
    { path: '/board', component: BoardPage },
    { path: '/ticket/:id', component: TicketPage },
    { path: '/search', component: SearchPage },
  ],
})

// parbaude uz login
router.beforeEach((to) => {
  const token = localStorage.getItem("token") ?? null; // ja nav, tad null
  if (token === null && to.path !== '/login')
    return '/login';
  
  if (token && to.path === '/login')
    return '/board'

});

export default router;