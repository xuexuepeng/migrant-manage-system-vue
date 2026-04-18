<template>
  <div class="page-container">
    <NavBar />
    <div class="page-content">
      <div class="page-header">
        <div class="page-header-left">
          
          <div>
            <h2>⚠️ 预警中心</h2>
            <p>实时风险监控与预警处置</p>
          </div>
        </div>
      </div>

      <!-- 统计卡片 -->
      <div class="stats-row">
        <div class="stat-badge" :class="'stat-high'">
          <div class="stat-number">{{ stats.high || 0 }}</div>
          <div class="stat-label">高风险</div>
        </div>
        <div class="stat-badge stat-medium">
          <div class="stat-number">{{ stats.medium || 0 }}</div>
          <div class="stat-label">中风险</div>
        </div>
        <div class="stat-badge stat-low">
          <div class="stat-number">{{ stats.low || 0 }}</div>
          <div class="stat-label">低风险</div>
        </div>
        <div class="stat-badge stat-done">
          <div class="stat-number">{{ totalHandled }}</div>
          <div class="stat-label">已处置</div>
        </div>
      </div>

      <!-- 操作栏 -->
      <div class="action-bar">
        <div class="filter-area">
          <select v-model="filterLevel" @change="loadWarnings">
            <option value="">全部预警</option>
            <option value="high">高风险</option>
            <option value="medium">中风险</option>
            <option value="low">低风险</option>
          </select>
          <select v-model="filterStatus" @change="loadWarnings">
            <option value="">全部状态</option>
            <option value="0">未处置</option>
            <option value="2">已处置</option>
          </select>
        </div>
        <div class="action-btns">
          <button class="btn-detect" @click="detectWarnings" :disabled="detecting">
            {{ detecting ? '检测中...' : '🔍 触发预警检测' }}
          </button>
        </div>
      </div>

      <!-- 加载中 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <span>加载中...</span>
      </div>

      <!-- 预警列表 -->
      <div v-else class="warning-table">
        <div class="table-header">
          <span>预警事件列表</span>
          <span class="table-count">共 {{ warningList.length }} 条</span>
        </div>

        <div class="warning-list">
          <div
            v-for="warning in warningList"
            :key="warning.id"
            class="warning-row"
            :class="warning.level"
          >
            <div class="warning-level">
              <span :class="['level-tag', warning.level]">{{ getLevelText(warning.level) }}</span>
            </div>
            <div class="warning-info">
              <div class="warning-title">{{ warning.title }}</div>
              <div class="warning-desc">{{ warning.description }}</div>
              <div class="warning-meta">
                <span>📍 {{ warning.location }}</span>
                <span>🕐 {{ formatDateTime(warning.createTime) }}</span>
                <span v-if="warning.status === 2" class="handled-tag">
                  ✅ {{ warning.handler }} 已处置 · {{ formatDateTime(warning.handleTime) }}
                </span>
              </div>
            </div>
            <div class="warning-actions">
              <button
                v-if="warning.status !== 2"
                class="btn-handle"
                @click="handleWarning(warning)"
              >处置</button>
              <span v-else class="handled-text">已处置</span>
              <button class="btn-delete" @click="deleteWarning(warning)">删除</button>
            </div>
          </div>

          <div v-if="warningList.length === 0" class="empty-row">
            <div>暂无预警记录</div>
            <div class="empty-tip">点击"触发预警检测"自动生成预警</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 处置弹窗 -->
    <div v-if="showHandleModal" class="modal-overlay" @click.self="showHandleModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>🔔 处置预警</h3>
          <button class="close-btn" @click="showHandleModal = false">×</button>
        </div>
        <div class="modal-body">
          <p class="modal-warning-title">{{ currentWarning?.title }}</p>
          <p class="modal-warning-desc">{{ currentWarning?.description }}</p>
          <div class="form-group">
            <label>处置人 *</label>
            <input type="text" v-model="handlerName" placeholder="请输入处置人姓名">
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showHandleModal = false">取消</button>
          <button class="save-btn" @click="confirmHandle">确认处置</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NavBar from '@/components/NavBar.vue'
import { useMessage, showConfirm } from '@/composables/useMessage'

const msg = useMessage()
import { getWarningList, handleWarning as handleWarningApi, deleteWarning as deleteWarningApi, getWarningStats, detectWarnings as detectWarningsApi } from '@/api/warning'

const router = useRouter()
const warningList = ref([])
const stats = ref({ high: 0, medium: 0, low: 0, unhandled: 0 })
const loading = ref(false)
const detecting = ref(false)
const filterLevel = ref('')
const filterStatus = ref('')

// 处置弹窗
const showHandleModal = ref(false)
const currentWarning = ref(null)
const handlerName = ref('')

// 计算已处置数量（总数 - 未处置）
const totalHandled = computed(() => {
  return warningList.value.filter(w => w.status === 2).length
})

const getToken = () => localStorage.getItem('token')

// 加载预警列表
const loadWarnings = async () => {
  loading.value = true
  try {
    const params = {}
    if (filterLevel.value) params.level = filterLevel.value
    if (filterStatus.value !== '') params.status = Number(filterStatus.value)

    const res = await getWarningList(params)
    if (res.code === 200) {
      warningList.value = res.data || []
    } else {
      warningList.value = []
    }
  } catch (e) {
    console.error('加载预警失败', e)
    warningList.value = []
  } finally {
    loading.value = false
  }
}

// 加载统计
const loadStats = async () => {
  try {
    const res = await getWarningStats()
    if (res.code === 200) {
      stats.value = res.data || {}
    }
  } catch (e) {
    console.error('加载预警统计失败', e)
  }
}

// 触发预警检测
const detectWarnings = async () => {
  detecting.value = true
  try {
    const res = await detectWarningsApi()
    if (res.code === 200) {
      msg.success('预警检测完成，已自动生成新预警')
      await loadWarnings()
      await loadStats()
    } else {
      msg.error(res.message || '检测失败')
    }
  } catch (e) {
    console.error('预警检测失败', e)
    msg.error('预警检测失败，请重试')
  } finally {
    detecting.value = false
  }
}

// 打开处置弹窗
const handleWarning = (warning) => {
  currentWarning.value = warning
  handlerName.value = ''
  showHandleModal.value = true
}

// 确认处置
const confirmHandle = async () => {
  if (!handlerName.value.trim()) {
    msg.warning('请填写处置人姓名')
    return
  }
  try {
    const res = await handleWarningApi(currentWarning.value.id, handlerName.value)
    if (res.code === 200) {
      msg.success('处置成功')
      showHandleModal.value = false
      await loadWarnings()
      await loadStats()
    } else {
      msg.error(res.message || '处置失败')
    }
  } catch (e) {
    console.error('处置失败', e)
    msg.error('操作失败，请重试')
  }
}

// 删除预警
const deleteWarning = async (warning) => {
  if (!(await showConfirm(`确认删除预警"${warning.title}"吗？`))) return
  try {
    const res = await deleteWarningApi(warning.id)
    if (res.code === 200) {
      msg.success('删除成功')
      await loadWarnings()
      await loadStats()
    } else {
      msg.error(res.message || '删除失败')
    }
  } catch (e) {
    console.error('删除失败', e)
    msg.error('操作失败，请重试')
  }
}

const getLevelText = (level) => {
  return { high: '高风险', medium: '中风险', low: '低风险' }[level] || level
}

// 返回房屋看板
const goBack = () => {
  router.push('/dashboard')
}

const formatDateTime = (dt) => {
  if (!dt) return '--'
  if (typeof dt === 'string') {
    return dt.replace('T', ' ').substring(0, 16)
  }
  return String(dt).substring(0, 16)
}

onMounted(() => {
  loadWarnings()
  loadStats()
})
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

.page-header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  padding: 8px 18px;
  background: #ffffff;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #2c6b9e;
  font-weight: 500;
  transition: all 0.2s;
  white-space: nowrap;
  display: flex;
  align-items: center;
}

.back-btn:hover {
  background: #eef2f6;
  border-color: #2c6b9e;
  color: #1e4d7a;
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

/* 统计行 */
.stats-row {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}

.stat-badge {
  background: white;
  border-radius: 12px;
  padding: 20px;
  flex: 1;
  text-align: center;
  border: 1px solid #e4e7ed;
  border-top: 3px solid transparent;
}

.stat-high { border-top-color: #e53e3e; }
.stat-medium { border-top-color: #ed8936; }
.stat-low { border-top-color: #38a169; }
.stat-done { border-top-color: #8a9bb0; }

.stat-number {
  font-size: 32px;
  font-weight: 700;
  color: #1f2d3d;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 13px;
  color: #8a9bb0;
}

/* 操作栏 */
.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 12px 20px;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
}

.filter-area {
  display: flex;
  gap: 12px;
}

.filter-area select {
  padding: 6px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  font-size: 13px;
}

.btn-detect {
  padding: 8px 16px;
  background: #2c6b9e;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
}

.btn-detect:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 加载 */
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

/* 预警表格 */
.warning-table {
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

.warning-list {
  padding: 0;
}

.warning-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  border-bottom: 1px solid #eef2f6;
}

.warning-row.high { background: #fff5f5; }
.warning-row.medium { background: #fffaf0; }
.warning-row.low { background: #f0fdf4; }

.warning-level {
  width: 80px;
  flex-shrink: 0;
}

.level-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.level-tag.high { background: #fed7d7; color: #e53e3e; }
.level-tag.medium { background: #feebc8; color: #ed8936; }
.level-tag.low { background: #c6f6d5; color: #38a169; }

.warning-info {
  flex: 1;
}

.warning-title {
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 4px;
}

.warning-desc {
  font-size: 13px;
  color: #7f8c8d;
  margin-bottom: 6px;
}

.warning-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 11px;
  color: #a0aec0;
}

.handled-tag {
  color: #38a169;
}

.warning-actions {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-shrink: 0;
}

.btn-handle {
  padding: 6px 16px;
  background: #2c6b9e;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
}

.btn-delete {
  padding: 6px 12px;
  background: #fee2e2;
  color: #e53e3e;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
}

.handled-text {
  font-size: 12px;
  color: #38a169;
  padding: 6px 0;
}

.empty-row {
  text-align: center;
  padding: 60px;
  color: #8a9bb0;
}

.empty-tip {
  font-size: 12px;
  margin-top: 8px;
  color: #a0aec0;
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
  max-width: 480px;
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

.modal-warning-title {
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 8px;
}

.modal-warning-desc {
  font-size: 13px;
  color: #7f8c8d;
  margin-bottom: 16px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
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

.form-group input {
  padding: 8px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  font-size: 14px;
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
</style>
