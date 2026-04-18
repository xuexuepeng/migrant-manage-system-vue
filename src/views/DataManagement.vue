<template>
  <div class="data-management">
    <NavBar />
    <div class="data-container">
      <div class="page-header">
        <h2>📁 数据管理</h2>
        <p>流动人口信息管理 | 支持增删改查操作 | 自动记录变动日志</p>
      </div>

      <!-- 操作栏 -->
      <div class="action-bar">
        <div class="search-area">
          <input 
            type="text" 
            v-model="searchKeyword" 
            placeholder="搜索姓名/身份证号/手机号..."
            class="search-input"
            @keyup.enter="loadData"
          >
          <button class="search-btn" @click="loadData">🔍 搜索</button>
          <button class="reset-btn" @click="resetSearch">重置</button>
        </div>
      </div>

      <!-- 表格切换标签 -->
      <div class="table-tabs">
        <button 
          :class="['tab-btn', { active: activeTab === 'population' }]"
          @click="activeTab = 'population'"
        >
          📋 流动人口基本信息表
          <span class="tab-count">{{ populationTotal }}</span>
        </button>
        <button 
          :class="['tab-btn', { active: activeTab === 'change' }]"
          @click="activeTab = 'change'; loadChangeData()"
        >
          📝 流动人口信息变动表
          <span class="tab-count">{{ changeTotal }}</span>
        </button>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <span>加载中...</span>
      </div>

      <!-- 流动人口基本信息表 -->
      <div v-else-if="activeTab === 'population'" class="data-table-card">
        <div class="table-header">
          <span>📋 流动人口基本信息表</span>
          <span class="table-count">共 {{ populationTotal }} 条记录</span>
        </div>
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>姓名</th>
                <th>年龄</th>
                <th>性别</th>
                <th>身份证号</th>
                <th>手机号</th>
                <th>户籍地址</th>
                <th>现居住地址</th>
                <th>房东姓名</th>
                <th>房东电话</th>
                <th>职业</th>
                <th>所属乡镇</th>
                <th>录入时间</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in populationData" :key="item.id">
                <td>{{ (populationPage - 1) * populationPageSize + index + 1 }}</td>
                <td>{{ item.name || '--' }}</td>
                <td>{{ item.age || '--' }}</td>
                <td>{{ item.gender || '--' }}</td>
                <td>{{ maskIdCard(item.idNumber) }}</td>
                <td>{{ item.phone || '--' }}</td>
                <td>{{ item.hukouAddress || '--' }}</td>
                <td>{{ item.address || '--' }}</td>
                <td>{{ item.landlordName || '--' }}</td>
                <td>{{ item.landlordPhone || '--' }}</td>
                <td>{{ item.occupation || '--' }}</td>
                <td>{{ item.township || '--' }}</td>
                <td>{{ formatDate(item.entryTime) }}</td>
                <td>
                  <span :class="['status-badge', item.status === 1 ? 'active' : 'deleted']">
                    {{ item.status === 1 ? '正常' : '已删除' }}
                  </span>
                </td>
                <td>
                  <button class="edit-btn" @click="openEditModal(item)" :disabled="item.status !== 1">编辑</button>
                  <button class="delete-btn" @click="deleteRecord(item)" :disabled="item.status !== 1">删除</button>
                </td>
              </tr>
              <tr v-if="populationData.length === 0">
                <td colspan="15" class="empty-row">
                  <div>暂无数据</div>
                  <div class="empty-tip">点击"新增人口"添加数据</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <!-- 人口表分页 -->
        <div class="pagination-wrapper">
          <div class="pagination-info">共 {{ populationTotal }} 条，每页
            <select v-model.number="populationPageSize" @change="populationPage=1;loadData()" class="page-size-select">
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
            </select> 条
          </div>
          <div class="pagination-buttons">
            <button class="page-btn" :disabled="populationPage <= 1" @click="populationPage=1;loadData()">首页</button>
            <button class="page-btn" :disabled="populationPage <= 1" @click="populationPage--;loadData()">上一页</button>
            <span class="page-current">{{ populationPage }} / {{ Math.ceil(populationTotal / populationPageSize) || 1 }}</span>
            <button class="page-btn" :disabled="populationPage >= Math.ceil(populationTotal / populationPageSize)" @click="populationPage++;loadData()">下一页</button>
            <button class="page-btn" :disabled="populationPage >= Math.ceil(populationTotal / populationPageSize)" @click="populationPage=Math.ceil(populationTotal/populationPageSize);loadData()">末页</button>
          </div>
        </div>
      </div>

      <!-- 流动人口信息变动表 -->
      <div v-else-if="activeTab === 'change'" class="data-table-card">
        <div class="table-header">
          <span>📝 流动人口信息变动表</span>
          <span class="table-count">共 {{ changeTotal }} 条记录</span>
        </div>
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>姓名</th>
                <th>身份证号</th>
                <th>变动类型</th>
                <th>原地址</th>
                <th>新地址</th>
                <th>变动时间</th>
                <th>操作人</th>
                <th>备注</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in changeData" :key="item.id">
                <td>{{ (changePage - 1) * changePageSize + index + 1 }}</td>
                <td>{{ item.name || '--' }}</td>
                <td>{{ maskIdCard(item.idNumber) }}</td>
                <td>
                  <span :class="['change-type-badge', item.changeType]">
                    {{ getChangeTypeText(item.changeType) }}
                  </span>
                </td>
                <td>{{ item.oldAddress || '--' }}</td>
                <td>{{ item.newAddress || '--' }}</td>
                <td>{{ formatDateTime(item.changeTime) }}</td>
                <td>{{ item.operator || '系统' }}</td>
                <td>{{ item.remark || '--' }}</td>
              </tr>
              <tr v-if="changeData.length === 0">
                <td colspan="9" class="empty-row">
                  <div>暂无变动记录</div>
                  <div class="empty-tip">新增、编辑、删除操作会自动记录</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <!-- 变动表分页 -->
        <div class="pagination-wrapper">
          <div class="pagination-info">共 {{ changeTotal }} 条，每页
            <select v-model.number="changePageSize" @change="changePage=1;loadChangeData()" class="page-size-select">
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
            </select> 条
          </div>
          <div class="pagination-buttons">
            <button class="page-btn" :disabled="changePage <= 1" @click="changePage=1;loadChangeData()">首页</button>
            <button class="page-btn" :disabled="changePage <= 1" @click="changePage--;loadChangeData()">上一页</button>
            <span class="page-current">{{ changePage }} / {{ Math.ceil(changeTotal / changePageSize) || 1 }}</span>
            <button class="page-btn" :disabled="changePage >= Math.ceil(changeTotal / changePageSize)" @click="changePage++;loadChangeData()">下一页</button>
            <button class="page-btn" :disabled="changePage >= Math.ceil(changeTotal / changePageSize)" @click="changePage=Math.ceil(changeTotal/changePageSize);loadChangeData()">末页</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ modalTitle }}</h3>
          <button class="close-btn" @click="closeModal">×</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label>姓名 *</label>
              <input type="text" v-model="editForm.name" placeholder="请输入姓名">
            </div>
            <div class="form-group">
              <label>性别</label>
              <select v-model="editForm.gender">
                <option value="男">男</option>
                <option value="女">女</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>年龄</label>
              <input type="number" v-model="editForm.age" placeholder="请输入年龄">
            </div>
            <div class="form-group">
              <label>身份证号 *</label>
              <input type="text" v-model="editForm.idNumber" placeholder="请输入18位身份证号" maxlength="18">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>手机号 *</label>
              <input type="tel" v-model="editForm.phone" placeholder="请输入手机号" maxlength="11">
            </div>
            <div class="form-group">
              <label>户籍地址</label>
              <input type="text" v-model="editForm.hukouAddress" placeholder="请输入户籍地址">
            </div>
          </div>
          <div class="form-group">
            <label>现居住地址 *</label>
            <input type="text" v-model="editForm.address" placeholder="请输入现居住地址">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>房东姓名</label>
              <input type="text" v-model="editForm.landlordName" placeholder="请输入房东姓名">
            </div>
            <div class="form-group">
              <label>房东电话</label>
              <input type="tel" v-model="editForm.landlordPhone" placeholder="请输入房东电话">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>职业</label>
              <select v-model="editForm.occupation">
                <option value="建筑业">建筑业</option>
                <option value="制造业">制造业</option>
                <option value="服务业">服务业</option>
                <option value="交通运输">交通运输</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <div class="form-group">
              <label>所属乡镇</label>
              <select v-model="editForm.township">
                <option v-for="town in townships" :key="town" :value="town">{{ town }}</option>
              </select>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeModal">取消</button>
          <button class="save-btn" @click="saveRecord">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { useMessage, showConfirm } from '@/composables/useMessage'

const msg = useMessage()

const API_BASE = 'http://localhost:8080/api'

// 乡镇列表
const townships = [
  '蓝关街道', '三里镇', '洩湖镇', '华胥镇', '前卫镇', '汤峪镇', '焦岱镇',
  '玉山镇', '普化镇', '葛牌镇', '辋川镇', '蓝桥镇', '玉川镇', '灞源镇',
  '九间房镇', '厚镇', '三官庙镇', '安村镇', '孟村镇'
]

// 数据
const populationData = ref([])
const changeData = ref([])
const searchKeyword = ref('')
const loading = ref(false)
const activeTab = ref('population')  // population 或 change

// 分页 - 人口表
const populationPage = ref(1)
const populationPageSize = ref(10)
const populationTotal = ref(0)

// 分页 - 变动表
const changePage = ref(1)
const changePageSize = ref(10)
const changeTotal = ref(0)

// 弹窗相关
const showModal = ref(false)
const modalTitle = ref('新增人口')
const isEdit = ref(false)
const editForm = ref({
  id: null,
  name: '',
  age: '',
  gender: '男',
  idNumber: '',
  phone: '',
  hukouAddress: '',
  address: '',
  landlordName: '',
  landlordPhone: '',
  occupation: '建筑业',
  township: '蓝关街道'
})

// 获取Token
const getToken = () => {
  return localStorage.getItem('token')
}

// 获取变动类型文本
const getChangeTypeText = (type) => {
  const map = {
    'in': '流入',
    'out': '流出',
    'change': '地址变更'
  }
  return map[type] || type
}

// 加载人口数据
const loadData = async () => {
  loading.value = true
  try {
    const token = getToken()
    if (!token) {
      console.error('未找到Token，请重新登录')
      msg.error('登录已过期，请重新登录')
      window.location.href = '/login'
      return
    }
    
    const params = {
      page: populationPage.value,
      pageSize: populationPageSize.value
    }
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    
    const response = await fetch(`${API_BASE}/population/list?${new URLSearchParams(params).toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json'
      }
    })
    
    if (response.status === 401) {
      msg.error('登录已过期，请重新登录')
      localStorage.removeItem('token')
      window.location.href = '/login'
      return
    }
    
    const result = await response.json()
    
    if (result.code === 200) {
      if (result.data && result.data.list) {
        populationData.value = result.data.list
        populationTotal.value = result.data.total || 0
        console.log('加载人口数据成功，共', populationTotal.value, '条')
      } else if (Array.isArray(result.data)) {
        populationData.value = result.data
        populationTotal.value = result.data.length
      } else {
        populationData.value = []
        populationTotal.value = 0
      }
    } else {
      console.error('加载失败:', result.message)
      populationData.value = []
      populationTotal.value = 0
    }
  } catch (error) {
    console.error('加载数据错误:', error)
    populationData.value = []
    populationTotal.value = 0
  } finally {
    loading.value = false
  }
}

// 加载变动数据
const loadChangeData = async () => {
  loading.value = true
  try {
    const token = getToken()
    if (!token) return
    
    const params = {
      page: changePage.value,
      pageSize: changePageSize.value
    }
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    
    const response = await fetch(`${API_BASE}/change/list?${new URLSearchParams(params).toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json'
      }
    })
    
    const result = await response.json()
    
    if (result.code === 200) {
      if (result.data && result.data.list) {
        changeData.value = result.data.list
        changeTotal.value = result.data.total || 0
        console.log('加载变动数据成功，共', changeTotal.value, '条')
      } else if (Array.isArray(result.data)) {
        changeData.value = result.data
        changeTotal.value = result.data.length
      } else {
        changeData.value = []
        changeTotal.value = 0
      }
    } else {
      changeData.value = []
      changeTotal.value = 0
    }
  } catch (error) {
    console.error('加载变动数据错误:', error)
    changeData.value = []
    changeTotal.value = 0
  } finally {
    loading.value = false
  }
}

// 删除记录
const deleteRecord = async (item) => {
  if (!(await showConfirm(`确定删除 ${item.name} 的信息吗？\n删除后将记录到变动表`))) {
    return
  }
  
  try {
    const token = getToken()
    const response = await fetch(`${API_BASE}/population/delete/${item.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': token
      }
    })
    const result = await response.json()
    
    if (result.code === 200) {
      msg.success('删除成功，已记录到变动表')
      await loadData()  // 刷新人口表
      if (activeTab.value === 'change') {
        await loadChangeData()  // 刷新变动表
      }
    } else {
      msg.error(result.message || '删除失败')
    }
  } catch (error) {
    console.error('删除错误:', error)
    msg.error('删除失败，请重试')
  }
}

// 打开新增弹窗
const openAddModal = () => {
  modalTitle.value = '新增人口'
  isEdit.value = false
  editForm.value = {
    id: null,
    name: '',
    age: '',
    gender: '男',
    idNumber: '',
    phone: '',
    hukouAddress: '',
    address: '',
    landlordName: '',
    landlordPhone: '',
    occupation: '建筑业',
    township: '蓝关街道'
  }
  showModal.value = true
}

// 打开编辑弹窗
const openEditModal = (item) => {
  modalTitle.value = '编辑人口信息'
  isEdit.value = true
  editForm.value = { ...item }
  showModal.value = true
}

// 关闭弹窗
const closeModal = () => {
  showModal.value = false
}

// 保存记录
const saveRecord = async () => {
  if (!editForm.value.name || !editForm.value.idNumber || !editForm.value.phone || !editForm.value.address) {
    msg.warning('请填写必填项：姓名、身份证号、手机号、居住地址')
    return
  }
  
  try {
    const token = getToken()
    const url = isEdit.value 
      ? `${API_BASE}/population/update`
      : `${API_BASE}/population/add`
    
    const method = isEdit.value ? 'PUT' : 'POST'
    
    const submitData = {
      name: editForm.value.name,
      gender: editForm.value.gender,
      age: editForm.value.age ? parseInt(editForm.value.age) : null,
      idNumber: editForm.value.idNumber,
      phone: editForm.value.phone,
      hukouAddress: editForm.value.hukouAddress,
      address: editForm.value.address,
      landlordName: editForm.value.landlordName,
      landlordPhone: editForm.value.landlordPhone,
      occupation: editForm.value.occupation,
      township: editForm.value.township
    }
    
    if (isEdit.value) {
      submitData.id = editForm.value.id
    }
    
    const response = await fetch(url, {
      method: method,
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(submitData)
    })
    
    const result = await response.json()
    
    if (result.code === 200) {
      msg.success(isEdit.value ? '编辑成功，已记录到变动表' : '新增成功，已记录到变动表')
      closeModal()
      await loadData()  // 刷新人口表
      if (activeTab.value === 'change') {
        await loadChangeData()  // 刷新变动表
      }
    } else {
      msg.error(result.message || '操作失败')
    }
  } catch (error) {
    console.error('保存失败:', error)
    msg.error('操作失败，请重试')
  }
}

// 重置搜索
const resetSearch = () => {
  searchKeyword.value = ''
  if (activeTab.value === 'population') {
    populationPage.value = 1
    loadData()
  } else {
    changePage.value = 1
    loadChangeData()
  }
}

// 导出数据
const exportData = () => {
  const dataToExport = activeTab.value === 'population' ? populationData.value : changeData.value
  msg.success(`导出 ${dataToExport.length} 条数据，格式为Excel`)
}

// 身份证脱敏
const maskIdCard = (idCard) => {
  if (!idCard) return ''
  if (idCard.length === 18) {
    return idCard.substring(0, 6) + '********' + idCard.substring(14)
  }
  return idCard
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '--'
  if (dateStr.includes('T')) {
    return dateStr.split('T')[0]
  }
  if (dateStr.includes(' ')) {
    return dateStr.split(' ')[0]
  }
  if (dateStr.length >= 10) {
    return dateStr.substring(0, 10)
  }
  return dateStr
}

// 格式化日期时间
const formatDateTime = (dateStr) => {
  if (!dateStr) return '--'
  if (dateStr.includes('T')) {
    return dateStr.replace('T', ' ').substring(0, 19)
  }
  if (dateStr.includes(' ')) {
    return dateStr.substring(0, 19)
  }
  return dateStr
}

// 页面加载时获取数据
onMounted(() => {
  console.log('数据管理页面加载')
  loadData()
})
</script>

<style scoped>
.data-management {
  min-height: 100vh;
  background: #f0f2f5;
}

.data-container {
  padding: 24px;
  max-width: 1600px;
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
  flex-wrap: wrap;
}

.search-input {
  width: 280px;
  padding: 8px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  font-size: 14px;
}

.search-btn, .reset-btn, .add-btn, .export-btn {
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  border: none;
}

.search-btn {
  background: #2c6b9e;
  color: white;
}

.reset-btn {
  background: #f8fafc;
  border: 1px solid #e4e7ed;
}

.add-btn {
  background: #38a169;
  color: white;
}

.export-btn {
  background: #ed8936;
  color: white;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

/* 表格切换标签 */
.table-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.tab-btn {
  padding: 10px 24px;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #5a6874;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.tab-btn.active {
  background: #2c6b9e;
  border-color: #2c6b9e;
  color: white;
}

.tab-count {
  background: rgba(0,0,0,0.1);
  padding: 2px 6px;
  border-radius: 20px;
  font-size: 12px;
}

.tab-btn.active .tab-count {
  background: rgba(255,255,255,0.2);
}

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

.data-table-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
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

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.data-table th,
.data-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eef2f6;
}

.data-table th {
  background: #f8fafc;
  font-weight: 600;
  color: #5a6874;
  white-space: nowrap;
}

.data-table td {
  color: #2c3e50;
}

.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
}

.status-badge.active {
  background: #e6fffa;
  color: #38a169;
}

.status-badge.deleted {
  background: #fee2e2;
  color: #e53e3e;
}

.change-type-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
}

.change-type-badge.in {
  background: #e6fffa;
  color: #38a169;
}

.change-type-badge.out {
  background: #fee2e2;
  color: #e53e3e;
}

.change-type-badge.change {
  background: #feebc8;
  color: #ed8936;
}

.edit-btn, .delete-btn {
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 11px;
  margin-right: 4px;
  border: none;
}

.edit-btn {
  background: #eef2ff;
  color: #2c6b9e;
}

.edit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.delete-btn {
  background: #fee2e2;
  color: #e53e3e;
}

.delete-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.empty-row {
  text-align: center;
  padding: 40px;
  color: #8a9bb0;
}

.empty-tip {
  font-size: 12px;
  margin-top: 8px;
  color: #a0aec0;
}

/* 分页器 */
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

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 700px;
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

@media (max-width: 768px) {
  .action-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .search-area {
    flex-direction: column;
  }
  .search-input {
    width: 100%;
  }
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>