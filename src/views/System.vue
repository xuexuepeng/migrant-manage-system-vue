<template>
  <div class="page-container">
    <NavBar />
    <div class="page-content">
      <div class="page-header">
        <h2>⚙️ 系统管理</h2>
        <p>用户权限与系统配置</p>
      </div>
      
      <div class="two-columns">
        <div class="card">
          <h3>👥 用户管理</h3>
          <div class="user-list">
            <div v-for="user in users" :key="user.id" class="user-item">
              <div class="user-avatar-sm">{{ user.name.charAt(0) }}</div>
              <div class="user-info">
                <div class="user-name">{{ user.name }}</div>
                <div class="user-role">{{ user.role }}</div>
              </div>
              <div class="user-actions">
                <button class="icon-btn" @click="editUser(user)">✏️</button>
                <button class="icon-btn" @click="deleteUser(user)">🗑️</button>
              </div>
            </div>
          </div>
          <button class="btn-add" @click="addUser">+ 添加用户</button>
        </div>
        
        <div class="card">
          <h3>🔐 安全配置</h3>
          <div class="config-item">
            <span class="config-label">设备绑定</span>
            <span class="config-value">{{ deviceBound ? '已绑定' : '未绑定' }}</span>
            <button class="config-btn" @click="bindDevice">配置</button>
          </div>
          <div class="config-item">
            <span class="config-label">登录审计</span>
            <span class="config-value">最近登录：{{ lastLogin }}</span>
            <button class="config-btn" @click="viewLog">查看</button>
          </div>
          <div class="config-item">
            <span class="config-label">数据加密</span>
            <span class="config-value">国密算法 SM2/SM4</span>
            <button class="config-btn" @click="configEncrypt">配置</button>
          </div>
        </div>
      </div>
      
      <div class="card">
        <h3>📊 数据管理</h3>
        <div class="data-stats">
          <div class="data-item">
            <div class="data-number">{{ dataStats.totalRecords.toLocaleString() }}</div>
            <div class="data-label">总记录数</div>
          </div>
          <div class="data-item">
            <div class="data-number">{{ dataStats.todayRecords }}</div>
            <div class="data-label">今日新增</div>
          </div>
          <div class="data-item">
            <div class="data-number">{{ dataStats.storageSize }}</div>
            <div class="data-label">存储空间</div>
          </div>
        </div>
        <div class="data-actions">
          <button class="data-btn" @click="backupData">💾 数据备份</button>
          <button class="data-btn" @click="exportData">📤 导出数据</button>
          <button class="data-btn danger" @click="clearCache">🗑️ 清理缓存</button>
        </div>
      </div>
      
      <div class="card">
        <h3>ℹ️ 系统信息</h3>
        <div class="info-row">
          <span>系统版本：</span>
          <span>v2.0.0</span>
        </div>
        <div class="info-row">
          <span>最后更新：</span>
          <span>2026-03-28</span>
        </div>
        <div class="info-row">
          <span>数据库状态：</span>
          <span class="status-ok">运行正常</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { useMessage, showConfirm } from '@/composables/useMessage'

const msg = useMessage()

const users = ref([
  { id: 1, name: '张明', role: '县级管理员' },
  { id: 2, name: '李华', role: '乡镇管理员' },
  { id: 3, name: '王芳', role: '社区网格员' }
])

const deviceBound = ref(true)
const lastLogin = ref('2026-03-28 09:30')
const dataStats = ref({
  totalRecords: 128942,
  todayRecords: 347,
  storageSize: '2.4GB'
})

const editUser = (user) => msg.info(`编辑用户：${user.name}`)
const deleteUser = async (user) => { if (await showConfirm('确定删除？')) users.value = users.value.filter(u => u.id !== user.id) }
const addUser = () => msg.info('添加用户功能开发中')
const bindDevice = () => msg.info('设备绑定配置')
const viewLog = () => msg.info('审计日志查看')
const configEncrypt = () => msg.info('加密配置')
const backupData = () => msg.info('开始数据备份')
const exportData = () => msg.info('导出数据')
const clearCache = async () => { if (await showConfirm('确定清理缓存？')) msg.success('缓存已清理') }
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background: #f0f2f5;
}

.page-content {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 8px;
}

.two-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e4e7ed;
  margin-bottom: 20px;
}

.card h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eef2f6;
}

.user-list {
  margin-bottom: 16px;
}

.user-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #eef2f6;
}

.user-avatar-sm {
  width: 36px;
  height: 36px;
  background: #2c6b9e;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
}

.user-info {
  flex: 1;
}

.user-name {
  font-weight: 500;
}

.user-role {
  font-size: 12px;
  color: #8a9bb0;
}

.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  padding: 4px;
}

.btn-add {
  width: 100%;
  padding: 8px;
  background: #f8fafc;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  color: #2c6b9e;
}

.config-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #eef2f6;
}

.config-label {
  font-weight: 500;
}

.config-value {
  flex: 1;
  margin-left: 16px;
  font-size: 13px;
  color: #7f8c8d;
}

.config-btn {
  padding: 4px 12px;
  background: #f8fafc;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  cursor: pointer;
}

.data-stats {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.data-item {
  flex: 1;
  text-align: center;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
}

.data-number {
  font-size: 24px;
  font-weight: 600;
  color: #2c6b9e;
}

.data-label {
  font-size: 12px;
  color: #8a9bb0;
  margin-top: 4px;
}

.data-actions {
  display: flex;
  gap: 12px;
}

.data-btn {
  flex: 1;
  padding: 8px;
  background: #f8fafc;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
}

.data-btn.danger {
  color: #e53e3e;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #eef2f6;
}

.status-ok {
  color: #38a169;
}
</style>