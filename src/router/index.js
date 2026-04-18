import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useMessage } from '@/composables/useMessage'

const msg = useMessage()

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue')
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { title: '智慧驾驶舱', permission: 'all' }
  },
  {
    path: '/data-management',
    name: 'DataManagement',
    component: () => import('@/views/DataManagement.vue'),
    meta: { title: '数据管理', permission: 'admin,manager,operator' }
  },
  {
    path: '/collection',
    name: 'Collection',
    component: () => import('@/views/Collection.vue'),
    meta: { title: '信息采集', permission: 'all' }
  },
  {
    path: '/mobile',
    name: 'Mobile',
    component: () => import('@/views/Mobile.vue'),
    meta: { title: '移动端信息采集', permission: 'all' }
  },
  {
    path: '/statistics',
    name: 'Statistics',
    component: () => import('@/views/Statistics.vue'),
    meta: { title: '统计分析', permission: 'admin,manager' }
  },
  {
    path: '/warning',
    name: 'Warning',
    component: () => import('@/views/Warning.vue'),
    meta: { title: '预警中心', permission: 'all' }
  },
  {
    path: '/service',
    name: 'Service',
    component: () => import('@/views/Service.vue'),
    meta: { title: '服务管理', permission: 'all' }
  },
  {
    path: '/user-management',
    name: 'UserManagement',
    component: () => import('@/views/UserManagement.vue'),
    meta: { title: '用户管理', permission: 'admin' }
  },
  {
    path: '/system',
    name: 'System',
    component: () => import('@/views/System.vue'),
    meta: { title: '系统管理', permission: 'admin' }
  },
  {
    path: '/qrcode-management',
    name: 'QRCodeManagement',
    component: () => import('@/views/QRCodeManagement.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/registration/:token',
    name: 'MobileSubmission',
    component: () => import('@/views/MobileSubmission.vue'),
    meta: { public: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由权限守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  // 恢复登录状态
  if (!userStore.isLoggedIn && localStorage.getItem('userRole')) {
    userStore.restoreSession()
  }
  
  if (to.path !== '/login' && !userStore.isLoggedIn) {
    next('/login')
    return
  }
  
  // 权限检查
  const requiredPermission = to.meta.permission
  if (requiredPermission && requiredPermission !== 'all') {
    const userRole = userStore.role
    const permissionMap = {
      admin: ['admin', 'manager', 'operator'],
      manager: ['manager', 'operator'],
      operator: ['operator'],
      viewer: ['viewer']
    }
    
    const userPermissions = permissionMap[userRole] || []
    const hasPermission = requiredPermission.split(',').some(p => userPermissions.includes(p))
    
    if (!hasPermission) {
      msg.error('您没有权限访问该页面')
      next('/dashboard')
      return
    }
  }
  
  next()
})

export default router