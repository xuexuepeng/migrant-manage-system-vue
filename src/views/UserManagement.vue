<template>
  <div class="user-management">
    <NavBar />
    <div class="user-container">
      <div class="page-header">
        <h2>👥 用户管理</h2>
        <p>系统用户管理 | 角色权限分配</p>
      </div>

      <!-- 操作栏 -->
      <div class="action-bar">
        <div class="search-area">
          <input
            type="text"
            v-model="searchKeyword"
            placeholder="搜索用户名/姓名/手机号..."
            class="search-input"
            @keyup.enter="loadUsers"
          >
          <button class="search-btn" @click="loadUsers">🔍 搜索</button>
          <button class="reset-btn" @click="resetSearch">重置</button>
        </div>
        <button class="add-btn" @click="openAddModal">+ 新增用户</button>
      </div>

      <!-- 加载中 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <span>加载中...</span>
      </div>

      <!-- 用户列表 -->
      <div v-else class="user-table-card">
        <div class="table-header">
          <span>系统用户列表</span>
          <span class="table-count">共 {{ users.length }} 个用户</span>
        </div>
        <div class="table-wrapper">
          <table class="user-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>用户名</th>
                <th>姓名</th>
                <th>角色</th>
                <th>手机号</th>
                <th>邮箱</th>
                <th>所属区域</th>
                <th>最后登录</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(user, index) in paginatedUsers" :key="user.id">
                <td>{{ (currentPage - 1) * pageSize + index + 1 }}</td>
                <td>{{ user.username }}</td>
                <td>{{ user.realName }}</td>
                <td>
                  <span :class="['role-badge', user.role]">
                    {{ getRoleName(user.role) }}
                  </span>
                </td>
                <td>{{ user.phone || '--' }}</td>
                <td>{{ user.email || '--' }}</td>
                <td>{{ user.region || '全县' }}</td>
                <td>{{ formatDateTime(user.lastLoginTime) }}</td>
                <td>
                  <span :class="['status-badge', user.status === 1 ? 'active' : 'disabled']">
                    {{ user.status === 1 ? '启用' : '禁用' }}
                  </span>
                </td>
                <td>
                  <button class="edit-btn" @click="openEditModal(user)">编辑</button>
                  <button class="reset-pwd-btn" @click="doResetPassword(user)">重置密码</button>
                  <button
                    class="status-toggle-btn"
                    @click="toggleStatus(user)"
                    v-if="user.role !== 'admin'"
                  >{{ user.status === 1 ? '禁用' : '启用' }}</button>
                  <button class="delete-btn" @click="doDeleteUser(user)" v-if="user.role !== 'admin'">删除</button>
                </td>
              </tr>
              <tr v-if="users.length === 0">
                <td colspan="10" class="empty-row">暂无用户数据</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 分页 -->
        <div class="pagination-wrapper" v-if="users.length > 0">
          <div class="pagination-info">共 {{ users.length }} 条，每页
            <select v-model.number="pageSize" @change="currentPage=1" class="page-size-select">
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
            </select> 条
          </div>
          <div class="pagination-buttons">
            <button class="page-btn" :disabled="currentPage === 1" @click="currentPage = 1">首页</button>
            <button class="page-btn" :disabled="currentPage === 1" @click="prevPage">上一页</button>
            <span class="page-current">{{ currentPage }} / {{ totalPages }}</span>
            <button class="page-btn" :disabled="currentPage >= totalPages" @click="nextPage">下一页</button>
            <button class="page-btn" :disabled="currentPage >= totalPages" @click="currentPage = totalPages">末页</button>
          </div>
        </div>
      </div>

      <!-- 角色权限说明 -->
      <div class="permission-card">
        <div class="card-header">
          <span>🔐 角色权限说明</span>
        </div>
        <div class="permission-list">
          <div class="permission-item">
            <span class="role-tag admin">超级管理员</span>
            <span class="permission-desc">拥有所有权限，可管理用户、配置系统、查看全部数据</span>
          </div>
          <div class="permission-item">
            <span class="role-tag manager">县级管理员</span>
            <span class="permission-desc">可查看全县数据、管理用户、统计分析、数据管理</span>
          </div>
          <div class="permission-item">
            <span class="role-tag operator">乡镇管理员</span>
            <span class="permission-desc">可查看本乡镇数据、信息采集、预警处理、服务管理</span>
          </div>
          <div class="permission-item">
            <span class="role-tag viewer">社区网格员</span>
            <span class="permission-desc">可查看本社区数据、信息录入、预警查看、服务查询</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 新增/编辑用户弹窗 -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ modalTitle }}</h3>
          <button class="close-btn" @click="closeModal">×</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label>用户名 *</label>
              <input type="text" v-model="editForm.username" placeholder="请输入用户名" :disabled="isEdit">
            </div>
            <div class="form-group">
              <label>姓名 *</label>
              <input type="text" v-model="editForm.realName" placeholder="请输入真实姓名">
            </div>
          </div>
          <div class="form-row" v-if="!isEdit">
            <div class="form-group">
              <label>初始密码</label>
              <input type="text" value="默认密码：123456" disabled class="default-pwd">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>手机号 *</label>
              <input type="tel" v-model="editForm.phone" placeholder="请输入手机号">
            </div>
            <div class="form-group">
              <label>邮箱</label>
              <input type="email" v-model="editForm.email" placeholder="请输入邮箱">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>角色 *</label>
              <select v-model="editForm.role">
                <option value="manager">县级管理员</option>
                <option value="operator">乡镇管理员</option>
                <option value="viewer">社区网格员</option>
              </select>
            </div>
            <div class="form-group">
              <label>所属区域</label>
              <input type="text" v-model="editForm.region" placeholder="如：蓝关街道">
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeModal">取消</button>
          <button class="save-btn" @click="saveUser">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { useMessage, showConfirm } from '@/composables/useMessage'

const msg = useMessage()
import {
  getUserList,
  addUser,
  updateUser,
  deleteUser as deleteUserApi,
  resetPassword as resetPasswordApi,
  updateUserStatus
} from '@/api/service'

const users = ref([])
const searchKeyword = ref('')
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

// 弹窗
const showModal = ref(false)
const modalTitle = ref('新增用户')
const isEdit = ref(false)
const editForm = ref({
  id: null,
  username: '',
  realName: '',
  phone: '',
  email: '',
  role: 'viewer',
  region: ''
})

const totalPages = computed(() => Math.max(1, Math.ceil(users.value.length / pageSize.value)))

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return users.value.slice(start, start + pageSize.value)
})

const getRoleName = (role) => {
  return { admin: '超级管理员', manager: '县级管理员', operator: '乡镇管理员', viewer: '社区网格员' }[role] || role
}

const formatDateTime = (dt) => {
  if (!dt) return '--'
  return String(dt).replace('T', ' ').substring(0, 16)
}

// 加载用户
const loadUsers = async () => {
  loading.value = true
  try {
    const res = await getUserList(searchKeyword.value || undefined)
    if (res.code === 200) {
      users.value = res.data || []
    } else {
      users.value = []
    }
  } catch (e) {
    console.error('加载用户失败', e)
    users.value = []
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchKeyword.value = ''
  currentPage.value = 1
  loadUsers()
}

const prevPage = () => { if (currentPage.value > 1) currentPage.value-- }
const nextPage = () => { if (currentPage.value < totalPages.value) currentPage.value++ }

// 打开新增弹窗
const openAddModal = () => {
  modalTitle.value = '新增用户'
  isEdit.value = false
  editForm.value = { id: null, username: '', realName: '', phone: '', email: '', role: 'viewer', region: '' }
  showModal.value = true
}

// 打开编辑弹窗
const openEditModal = (user) => {
  modalTitle.value = '编辑用户'
  isEdit.value = true
  editForm.value = {
    id: user.id,
    username: user.username,
    realName: user.realName,
    phone: user.phone || '',
    email: user.email || '',
    role: user.role,
    region: user.region || ''
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

// 保存用户
const saveUser = async () => {
  if (!editForm.value.username || !editForm.value.realName || !editForm.value.phone) {
    msg.warning('请填写必填项：用户名、姓名、手机号')
    return
  }
  try {
    let res
    if (isEdit.value) {
      res = await updateUser(editForm.value)
    } else {
      res = await addUser(editForm.value)
    }
    if (res.code === 200) {
      msg.success(isEdit.value ? '编辑成功' : '新增成功，初始密码为 123456')
      closeModal()
      await loadUsers()
    } else {
      msg.error(res.message || '操作失败')
    }
  } catch (e) {
    console.error('保存用户失败', e)
    msg.error('操作失败，请重试')
  }
}

// 重置密码
const doResetPassword = async (user) => {
  if (!(await showConfirm(`确认将 ${user.realName} 的密码重置为默认密码 123456 吗？`))) return
  try {
    const res = await resetPasswordApi(user.id)
    if (res.code === 200) {
      msg.success('密码已重置为 123456')
    } else {
      msg.error(res.message || '重置失败')
    }
  } catch (e) {
    console.error('重置密码失败', e)
    msg.error('操作失败，请重试')
  }
}

// 切换用户状态
const toggleStatus = async (user) => {
  const newStatus = user.status === 1 ? 0 : 1
  const action = newStatus === 0 ? '禁用' : '启用'
  if (!(await showConfirm(`确认${action}用户 ${user.realName} 吗？`))) return
  try {
    const res = await updateUserStatus(user.id, newStatus)
    if (res.code === 200) {
      msg.success(`${action}成功`)
      await loadUsers()
    } else {
      msg.error(res.message || `${action}失败`)
    }
  } catch (e) {
    console.error('切换状态失败', e)
    msg.error('操作失败，请重试')
  }
}

// 删除用户
const doDeleteUser = async (user) => {
  if (!(await showConfirm(`确认删除用户 ${user.realName} 吗？此操作不可恢复。`))) return
  try {
    const res = await deleteUserApi(user.id)
    if (res.code === 200) {
      msg.success('删除成功')
      await loadUsers()
    } else {
      msg.error(res.message || '删除失败')
    }
  } catch (e) {
    console.error('删除用户失败', e)
    msg.error('操作失败，请重试')
  }
}

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.user-management {
  min-height: 100vh;
  background: #f0f2f5;
}

.user-container {
  padding: 24px;
  max-width: 1400px;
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

.page-header p {
  color: #8a9bb0;
  font-size: 14px;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
  background: white;
  padding: 16px 20px;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
}

.search-area {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  width: 280px;
  padding: 8px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  font-size: 14px;
}

.search-btn, .reset-btn, .add-btn {
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  border: none;
}

.search-btn { background: #2c6b9e; color: white; }
.reset-btn { background: #f8fafc; border: 1px solid #e4e7ed; }
.add-btn { background: #38a169; color: white; }

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 60px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
}

.loading-spinner {
  width: 24px;
  height: 24px;
  border: 3px solid #e4e7ed;
  border-top-color: #2c6b9e;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.user-table-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
  margin-bottom: 20px;
}

.table-header {
  padding: 16px 20px;
  background: #f8fafc;
  border-bottom: 1px solid #eef2f6;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #1f2d3d;
}

.table-count {
  font-size: 12px;
  color: #8a9bb0;
  font-weight: normal;
}

.table-wrapper {
  overflow-x: auto;
}

.user-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.user-table th,
.user-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eef2f6;
}

.user-table th {
  background: #f8fafc;
  font-weight: 600;
  color: #5a6874;
  white-space: nowrap;
}

.role-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
}

.role-badge.admin { background: #e53e3e; color: white; }
.role-badge.manager { background: #2c6b9e; color: white; }
.role-badge.operator { background: #ed8936; color: white; }
.role-badge.viewer { background: #38a169; color: white; }

.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
}

.status-badge.active { background: #e6fffa; color: #38a169; }
.status-badge.disabled { background: #fee2e2; color: #e53e3e; }

.edit-btn, .reset-pwd-btn, .delete-btn, .status-toggle-btn {
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 11px;
  margin-right: 4px;
  border: none;
}

.edit-btn { background: #eef2ff; color: #2c6b9e; }
.reset-pwd-btn { background: #feebc8; color: #ed8936; }
.delete-btn { background: #fee2e2; color: #e53e3e; }
.status-toggle-btn { background: #e9ecef; color: #5a6874; }

.empty-row {
  text-align: center;
  padding: 40px;
  color: #8a9bb0;
}

/* 分页器 - 统一风格 */
.pagination-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  border-top: 1px solid #eef2f6;
  background: #fafbfc;
  flex-wrap: wrap;
  gap: 12px;
}

.pagination-info {
  font-size: 13px;
  color: #5a6874;
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-size-select {
  padding: 4px 8px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  font-size: 13px;
  color: #2c3e50;
  cursor: pointer;
}

.pagination-buttons {
  display: flex;
  align-items: center;
  gap: 6px;
}

.page-btn {
  padding: 5px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  font-size: 13px;
  color: #2c6b9e;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background: #2c6b9e;
  color: white;
  border-color: #2c6b9e;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-current {
  font-size: 13px;
  color: #2c3e50;
  font-weight: 500;
  padding: 0 8px;
}

.permission-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
}

.card-header {
  padding: 16px 20px;
  background: #f8fafc;
  border-bottom: 1px solid #eef2f6;
  font-weight: 600;
  color: #1f2d3d;
}

.permission-list {
  padding: 16px 20px;
}

.permission-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid #eef2f6;
}

.permission-item:last-child {
  border-bottom: none;
}

.role-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  min-width: 100px;
  text-align: center;
}

.role-tag.admin { background: #e53e3e; color: white; }
.role-tag.manager { background: #2c6b9e; color: white; }
.role-tag.operator { background: #ed8936; color: white; }
.role-tag.viewer { background: #38a169; color: white; }

.permission-desc {
  font-size: 13px;
  color: #5a6874;
}

/* 弹窗 */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 600px;
  max-height: 85vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eef2f6;
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1f2d3d;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #8a9bb0;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #eef2f6;
}

.cancel-btn, .save-btn {
  padding: 8px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  border: none;
}

.cancel-btn {
  background: #f8fafc;
  border: 1px solid #e4e7ed;
}

.save-btn {
  background: #2c6b9e;
  color: white;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 13px;
  font-weight: 500;
  color: #2c3e50;
}

.form-group input,
.form-group select {
  padding: 8px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  font-size: 14px;
}

.default-pwd {
  background: #f8fafc;
  color: #8a9bb0;
}

@media (max-width: 768px) {
  .action-bar { flex-direction: column; align-items: stretch; }
  .search-area { flex-direction: column; }
  .search-input { width: 100%; }
  .form-row { grid-template-columns: 1fr; }
}
</style>
