<!-- <template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>🏛️ 流动人口智慧管理系统</h1>
        <p>县域基层社会治理数字化平台</p>
      </div>
      <div class="login-body">
        <div class="input-group">
          <label>角色选择</label>
          <select v-model="selectedRole" class="login-input">
            <option value="admin">超级管理员</option>
            <option value="manager">县级管理员</option>
            <option value="operator">乡镇/街道管理员</option>
            <option value="viewer">社区/村网格员</option>
          </select>
        </div>
        <div class="input-group">
          <label>用户名</label>
          <input 
            type="text" 
            v-model="username" 
            placeholder="请输入用户名" 
            class="login-input"
          >
        </div>
        <div class="input-group">
          <label>密码</label>
          <input 
            type="password" 
            v-model="password" 
            placeholder="请输入密码" 
            class="login-input"
            @keyup.enter="handleLogin"
          >
        </div>
        <button class="login-btn" @click="handleLogin">登 录</button>
        <div class="demo-tip">
          💡 演示账号：<br>
          - 超级管理员: admin / 123456<br>
          - 县级管理员: 张明 / 123456<br>
          - 乡镇管理员: 李华 / 123456<br>
          - 社区网格员: 赵强 / 123456
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const selectedRole = ref('admin')
const username = ref('')
const password = ref('')

const handleLogin = () => {
  let displayName = username.value
  if (!displayName) {
    const roleNames = {
      admin: '超级管理员',
      manager: '张明',
      operator: '李华',
      viewer: '赵强'
    }
    displayName = roleNames[selectedRole.value]
  }
  userStore.login(selectedRole.value, displayName)
  router.push('/dashboard')
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  background: white;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  width: 100%;
  max-width: 440px;
  overflow: hidden;
  animation: slideUp 0.5s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 32px;
  text-align: center;
  color: white;
}

.login-header h1 {
  font-size: 28px;
  margin-bottom: 8px;
}

.login-header p {
  opacity: 0.9;
  font-size: 14px;
}

.login-body {
  padding: 32px;
}

.input-group {
  margin-bottom: 24px;
}

.input-group label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 8px;
}

.login-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  font-size: 14px;
  transition: all 0.3s;
}

.login-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102,126,234,0.1);
}

.login-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s;
}

.login-btn:hover {
  transform: translateY(-2px);
}

.demo-tip {
  background: #fef3c7;
  border-radius: 12px;
  padding: 12px;
  margin-top: 20px;
  font-size: 12px;
  color: #d97706;
  line-height: 1.6;
}
</style> -->


<!-- 
============
以下为配合后端而修改
-->
<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>🏛️ 蓝田县空置房屋管理系统</h1>
        <p>县域基层社会治理数字化平台</p>
      </div>
      <div class="login-body">
        <div class="input-group">
          <label>用户名</label>
          <input 
            type="text" 
            v-model="loginForm.username" 
            placeholder="请输入用户名" 
            class="login-input"
          >
        </div>
        <div class="input-group">
          <label>密码</label>
          <input 
            type="password" 
            v-model="loginForm.password" 
            placeholder="请输入密码" 
            class="login-input"
            @keyup.enter="handleLogin"
          >
        </div>
        <button class="login-btn" :disabled="loading" @click="handleLogin">
          {{ loading ? '登录中...' : '登 录' }}
        </button>
        <div class="demo-tip">
          💡 测试账号：<br>
          - admin / 123456 (超级管理员)<br>
          - zhangming / 123456 (县级管理员)<br>
          - lihua / 123456 (乡镇管理员)<br>
          - zhaoqiang / 123456 (社区网格员)
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { login } from '@/api/auth'
import { useMessage } from '@/composables/useMessage'

const msg = useMessage()

const router = useRouter()
const userStore = useUserStore()

const loginForm = ref({
  username: 'admin',
  password: '123456'
})
const loading = ref(false)

const handleLogin = async () => {
  if (!loginForm.value.username || !loginForm.value.password) {
    msg.warning('请输入用户名和密码')
    return
  }
  
  loading.value = true
  try {
    const res = await login(loginForm.value)
    if (res.code === 200) {
      const { token, user, userId, username, realName, role, region } = res.data
      
      // 保存 token
      localStorage.setItem('token', token)
      
      // 保存用户信息到 store
      userStore.login({
        userId: userId,
        username: username,
        realName: realName,
        role: role,
        region: region
      })
      
      // 跳转到驾驶舱
      router.push('/dashboard')
    } else {
      msg.error(res.message || '登录失败')
    }
  } catch (error) {
    console.error('登录错误:', error)
    msg.error(error.message || '登录失败，请检查用户名和密码')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  background: white;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  width: 100%;
  max-width: 440px;
  overflow: hidden;
  animation: slideUp 0.5s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 32px;
  text-align: center;
  color: white;
}

.login-header h1 {
  font-size: 28px;
  margin-bottom: 8px;
}

.login-header p {
  opacity: 0.9;
  font-size: 14px;
}

.login-body {
  padding: 32px;
}

.input-group {
  margin-bottom: 24px;
}

.input-group label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 8px;
}

.login-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  font-size: 14px;
  transition: all 0.3s;
}

.login-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102,126,234,0.1);
}

.login-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.demo-tip {
  background: #fef3c7;
  border-radius: 12px;
  padding: 12px;
  margin-top: 20px;
  font-size: 12px;
  color: #d97706;
  line-height: 1.6;
}
</style>