// import { defineStore } from 'pinia'
// import { ref, computed } from 'vue'

// export const useUserStore = defineStore('user', () => {
//   // 状态
//   const username = ref('')
//   const role = ref('')
//   const isLoggedIn = ref(false)
//   const permissions = ref([])

//   // 角色配置
//   const roleConfig = {
//     admin: {
//       name: '超级管理员',
//       permissions: ['all'],
//       level: 100
//     },
//     manager: {
//       name: '县级管理员',
//       permissions: ['dashboard', 'data-management', 'collection', 'statistics', 'warning', 'service', 'user-view'],
//       level: 80
//     },
//     operator: {
//       name: '乡镇/街道管理员',
//       permissions: ['dashboard', 'collection', 'warning', 'service', 'data-view'],
//       level: 60
//     },
//     viewer: {
//       name: '社区网格员',
//       permissions: ['dashboard', 'collection-add', 'warning-view', 'service-view', 'data-view'],
//       level: 40
//     }
//   }

//   // 角色名称映射
//   const roleNames = {
//     admin: '超级管理员',
//     manager: '县级管理员',
//     operator: '乡镇管理员',
//     viewer: '社区网格员'
//   }

//   // 计算属性
//   const roleName = computed(() => roleNames[role.value] || '未知角色')
//   const userAvatar = computed(() => username.value?.charAt(0) || '用')
//   const userLevel = computed(() => roleConfig[role.value]?.level || 0)
//   const userPermissions = computed(() => roleConfig[role.value]?.permissions || [])

//   // 权限检查方法
//   const hasPermission = (permission) => {
//     if (role.value === 'admin') return true
//     return userPermissions.value.includes(permission) || userPermissions.value.includes('all')
//   }

//   // 方法
//   const login = (userRole, userName) => {
//     username.value = userName || '管理员'
//     role.value = userRole
//     isLoggedIn.value = true
//     permissions.value = roleConfig[userRole]?.permissions || []
//     localStorage.setItem('userRole', userRole)
//     localStorage.setItem('username', username.value)
//   }

//   const logout = () => {
//     username.value = ''
//     role.value = ''
//     isLoggedIn.value = false
//     permissions.value = []
//     localStorage.removeItem('userRole')
//     localStorage.removeItem('username')
//   }

//   const restoreSession = () => {
//     const savedRole = localStorage.getItem('userRole')
//     const savedName = localStorage.getItem('username')
//     if (savedRole && savedName) {
//       username.value = savedName
//       role.value = savedRole
//       isLoggedIn.value = true
//       permissions.value = roleConfig[savedRole]?.permissions || []
//       return true
//     }
//     return false
//   }

//   return {
//     username,
//     role,
//     isLoggedIn,
//     permissions,
//     roleName,
//     userAvatar,
//     userLevel,
//     userPermissions,
//     hasPermission,
//     login,
//     logout,
//     restoreSession
//   }
// })


// =============================================
// 以下为配合后端而修改
// =============================================

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 状态
  const userId = ref(null)
  const username = ref('')
  const realName = ref('')
  const role = ref('')
  const region = ref('')
  const isLoggedIn = ref(false)
  const permissions = ref([])

  // 角色配置
  const roleConfig = {
    admin: {
      name: '超级管理员',
      permissions: ['all'],
      level: 100
    },
    manager: {
      name: '县级管理员',
      permissions: ['dashboard', 'data-management', 'collection', 'statistics', 'warning', 'service', 'user-view'],
      level: 80
    },
    operator: {
      name: '乡镇管理员',
      permissions: ['dashboard', 'collection', 'warning', 'service', 'data-view'],
      level: 60
    },
    viewer: {
      name: '社区网格员',
      permissions: ['dashboard', 'collection-add', 'warning-view', 'service-view', 'data-view'],
      level: 40
    }
  }

  // 角色名称映射
  const roleNames = {
    admin: '超级管理员',
    manager: '县级管理员',
    operator: '乡镇管理员',
    viewer: '社区网格员'
  }

  // 计算属性
  const roleName = computed(() => roleNames[role.value] || '未知角色')
  const userAvatar = computed(() => realName.value?.charAt(0) || username.value?.charAt(0) || '用')
  const userLevel = computed(() => roleConfig[role.value]?.level || 0)
  const userPermissions = computed(() => roleConfig[role.value]?.permissions || [])

  // 权限检查方法
  const hasPermission = (permission) => {
    if (role.value === 'admin') return true
    return userPermissions.value.includes(permission) || userPermissions.value.includes('all')
  }

  // 登录方法
  const login = (userData) => {
    console.log('登录数据:', userData)  // 调试用
    userId.value = userData.userId || userData.id
    username.value = userData.username || ''
    realName.value = userData.realName || userData.realName || ''
    role.value = userData.role || ''
    region.value = userData.region || ''
    isLoggedIn.value = true
    permissions.value = roleConfig[role.value]?.permissions || []
    
    // 保存到 localStorage
    localStorage.setItem('userRole', role.value)
    localStorage.setItem('username', username.value)
    localStorage.setItem('realName', realName.value)
  }

  // 退出登录
  const logout = () => {
    userId.value = null
    username.value = ''
    realName.value = ''
    role.value = ''
    region.value = ''
    isLoggedIn.value = false
    permissions.value = []
    localStorage.removeItem('token')
    localStorage.removeItem('userRole')
    localStorage.removeItem('username')
    localStorage.removeItem('realName')
  }

  // 恢复会话
  const restoreSession = () => {
    const savedRole = localStorage.getItem('userRole')
    const savedName = localStorage.getItem('username')
    const savedRealName = localStorage.getItem('realName')
    const savedToken = localStorage.getItem('token')
    
    if (savedRole && savedName && savedToken) {
      username.value = savedName
      realName.value = savedRealName || savedName
      role.value = savedRole
      isLoggedIn.value = true
      permissions.value = roleConfig[savedRole]?.permissions || []
      return true
    }
    return false
  }

  return {
    userId,
    username,
    realName,
    role,
    region,
    isLoggedIn,
    permissions,
    roleName,
    userAvatar,
    userLevel,
    userPermissions,
    hasPermission,
    login,
    logout,
    restoreSession
  }
})