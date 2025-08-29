import { createRouter, createWebHistory } from 'vue-router'
import Editor from '../views/Editor.vue'
import Templates from '../views/Templates.vue'

const routes = [
  {
    path: '/',
    redirect: '/editor'
  },
  {
    path: '/editor',
    name: 'Editor',
    component: Editor
  },
  {
    path: '/templates',
    name: 'Templates',
    component: Templates
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router 