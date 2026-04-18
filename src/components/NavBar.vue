<!-- <template>
  <div class="navbar">
    <div class="navbar-left">
      <div class="logo" @click="goToDashboard">
        <span class="logo-icon">🏛️</span>
        <span class="logo-text">流动人口智慧管理系统</span>
      </div>
    </div>
    <div class="nav-menu">
      <div 
        v-for="item in visibleNavItems" 
        :key="item.path"
        :class="['nav-item', { active: isActive(item.path) }]"
        @click="navigate(item.path)"
      >
        <span class="nav-icon">{{ item.icon }}</span>
        <span class="nav-text">{{ item.name }}</span>
      </div>
    </div>
    <div class="user-info">
      <div class="user-badge">
        <span class="user-role">{{ userStore.roleName }}</span>
        <span class="user-name">{{ userStore.username }}</span>
      </div>
      <div class="user-avatar">
        {{ userStore.userAvatar }}
      </div>
      <div class="logout-btn" @click="handleLogout">
        <span>退出</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 所有导航项
const allNavItems = [
  { name: '驾驶舱', path: '/dashboard', icon: '📊', permission: 'all' },
  { name: '数据管理', path: '/data-management', icon: '📁', permission: 'admin,manager,operator' },
  { name: '信息采集', path: '/collection', icon: '📝', permission: 'all' },
  { name: '统计分析', path: '/statistics', icon: '📈', permission: 'admin,manager' },
  { name: '预警中心', path: '/warning', icon: '⚠️', permission: 'all' },
  { name: '服务管理', path: '/service', icon: '🎯', permission: 'all' },
  { name: '用户管理', path: '/user-management', icon: '👥', permission: 'admin' },
  { name: '系统管理', path: '/system', icon: '⚙️', permission: 'admin' }
]

// 根据权限过滤可见菜单
const visibleNavItems = computed(() => {
  const userRole = userStore.role
  return allNavItems.filter(item => {
    if (item.permission === 'all') return true
    const allowedRoles = item.permission.split(',')
    return allowedRoles.includes(userRole)
  })
})

// 判断当前激活的菜单项
const isActive = (path) => {
  return route.path === path
}

// 导航跳转
const navigate = (path) => {
  router.push(path)
}

// 点击Logo跳转到驾驶舱
const goToDashboard = () => {
  router.push('/dashboard')
}

// 退出登录
const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  padding: 0 24px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.logo:hover {
  opacity: 0.8;
}

.logo-icon {
  font-size: 24px;
}

.logo-text {
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #2c6b9e 0%, #38a169 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-menu {
  display: flex;
  gap: 4px;
  background: #f8fafc;
  padding: 4px;
  border-radius: 12px;
  flex-wrap: wrap;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
  font-weight: 500;
  color: #5a6874;
}

.nav-icon {
  font-size: 14px;
}

.nav-item:hover {
  background: #e9ecef;
  color: #2c3e50;
}

.nav-item.active {
  background: #ffffff;
  color: #2c6b9e;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-badge {
  text-align: right;
  line-height: 1.4;
}

.user-role {
  font-size: 11px;
  color: #8a9bb0;
}

.user-name {
  font-size: 13px;
  font-weight: 500;
  color: #1f2d3d;
}

.user-avatar {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #2c6b9e 0%, #38a169 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 500;
  font-size: 14px;
}

.logout-btn {
  cursor: pointer;
  font-size: 13px;
  color: #8a9bb0;
  padding: 6px 12px;
  border-radius: 6px;
  transition: all 0.2s;
}

.logout-btn:hover {
  background: #f1f5f9;
  color: #e53e3e;
}

@media (max-width: 1200px) {
  .nav-menu {
    flex-wrap: wrap;
  }
  .nav-item {
    padding: 4px 12px;
    font-size: 12px;
  }
  .logo-text {
    font-size: 14px;
  }
}

@media (max-width: 768px) {
  .navbar {
    padding: 0 12px;
  }
  .logo-text {
    display: none;
  }
  .nav-item .nav-text {
    display: none;
  }
  .nav-item {
    padding: 8px 12px;
  }
  .user-badge {
    display: none;
  }
}
</style> -->


//以下为配合后端而修改

<template>
  <div class="navbar">
    <div class="navbar-left">
      <div class="logo" @click="goToDashboard">
        <span class="logo-icon">🏛️</span>
        <span class="logo-text">蓝田县空置房屋管理</span>
      </div>
    </div>
    <div class="nav-menu">
      <div 
        v-for="item in visibleNavItems" 
        :key="item.path"
        :class="['nav-item', { active: isActive(item.path) }]"
        @click="navigate(item.path)"
      >
        <span class="nav-icon">{{ item.icon }}</span>
        <span class="nav-text">{{ item.name }}</span>
      </div>
    </div>
    <div class="user-info">
      <div class="user-badge">
        <span class="user-role">{{ userStore.roleName }}</span>
        <span class="user-name">{{ userStore.realName || userStore.username }}</span>
      </div>
      <div class="user-avatar">
        {{ userStore.userAvatar }}
      </div>
      <div class="logout-btn" @click="handleLogout">
        <span>退出</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 所有导航项
const allNavItems = [
  { name: '房屋看板', path: '/dashboard', icon: '📊', permission: 'all' },
  { name: '数据管理', path: '/data-management', icon: '📁', permission: 'admin,manager,operator' },
  { name: '信息采集', path: '/collection', icon: '📝', permission: 'all' },
  // { name: '移动端信息采集', path: '/mobile', icon: '📝', permission: 'all' },
  { name: '统计分析', path: '/statistics', icon: '📈', permission: 'admin,manager' },
  { name: '预警中心', path: '/warning', icon: '⚠️', permission: 'all' },
  { name: '服务管理', path: '/service', icon: '🎯', permission: 'all' },
  { name: '用户管理', path: '/user-management', icon: '👥', permission: 'admin' },
  { name: '系统管理', path: '/system', icon: '⚙️', permission: 'admin' }
]

// 根据权限过滤可见菜单
const visibleNavItems = computed(() => {
  const userRole = userStore.role
  if (!userRole) return []
  
  return allNavItems.filter(item => {
    if (item.permission === 'all') return true
    const allowedRoles = item.permission.split(',')
    return allowedRoles.includes(userRole)
  })
})

const isActive = (path) => {
  return route.path === path
}

const navigate = (path) => {
  router.push(path)
}

const goToDashboard = () => {
  router.push('/dashboard')
}

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  padding: 0 24px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.logo:hover {
  opacity: 0.8;
}

.logo-icon {
  font-size: 24px;
}

.logo-text {
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #2c6b9e 0%, #38a169 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-menu {
  display: flex;
  gap: 4px;
  background: #f8fafc;
  padding: 4px;
  border-radius: 12px;
  flex-wrap: wrap;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
  font-weight: 500;
  color: #5a6874;
}

.nav-icon {
  font-size: 14px;
}

.nav-item:hover {
  background: #e9ecef;
  color: #2c3e50;
}

.nav-item.active {
  background: #ffffff;
  color: #2c6b9e;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-badge {
  text-align: right;
  line-height: 1.4;
}

.user-role {
  font-size: 11px;
  color: #8a9bb0;
}

.user-name {
  font-size: 13px;
  font-weight: 500;
  color: #1f2d3d;
}

.user-avatar {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #2c6b9e 0%, #38a169 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 500;
  font-size: 14px;
}

.logout-btn {
  cursor: pointer;
  font-size: 13px;
  color: #8a9bb0;
  padding: 6px 12px;
  border-radius: 6px;
  transition: all 0.2s;
}

.logout-btn:hover {
  background: #f1f5f9;
  color: #e53e3e;
}

@media (max-width: 1200px) {
  .nav-menu {
    flex-wrap: wrap;
  }
  .nav-item {
    padding: 4px 12px;
    font-size: 12px;
  }
  .logo-text {
    font-size: 14px;
  }
}

@media (max-width: 768px) {
  .navbar {
    padding: 0 12px;
  }
  .logo-text {
    display: none;
  }
  .nav-item .nav-text {
    display: none;
  }
  .nav-item {
    padding: 8px 12px;
  }
  .user-badge {
    display: none;
  }
}
</style>