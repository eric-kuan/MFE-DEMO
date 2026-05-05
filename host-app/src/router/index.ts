import { createRouter, createWebHistory } from 'vue-router'
import { nextTick } from 'vue'
import Home from '../views/Home.vue'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(_to, from, savedPosition) {
    // 從子頁面「返回」時才恢復捲動位置（from.name 存在代表是路由跳轉，不是重新整理）
    if (savedPosition && from.name) {
      return new Promise((resolve) => {
        setTimeout(() => resolve(savedPosition), 10)
      })
    }
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home,
    },
    {
      path: '/memo',
      name: 'memo',
      component: () => import('../views/Memo.vue'),
    },
    {
      path: '/vue/page-a',
      name: 'vue-page-a',
      component: () => import('../views/VuePage.vue'),
    },
    {
      path: '/svelte/page-a',
      name: 'svelte-page-a',
      component: () => import('../views/SveltePage.vue'),
    },
    {
      path: '/vue/project',
      name: 'vue-project',
      component: () => import('../views/VueProject.vue'),
    },
    {
      path: '/svelte/project',
      name: 'svelte-project',
      component: () => import('../views/SvelteProject.vue'),
    },
  ],
})

// 關閉瀏覽器自動的 scroll restoration，由 Vue Router 控制
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual'
}

export default router
