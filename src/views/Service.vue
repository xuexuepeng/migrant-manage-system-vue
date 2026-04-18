<template>
  <div class="page-container">
    <NavBar />
    <div class="page-content">
      <div class="page-header">
        <h2>🎯 服务管理</h2>
        <p>政策推送与服务资源对接</p>
      </div>

      <!-- 标签页切换 -->
      <div class="tab-bar">
        <button :class="['tab-btn', { active: activeTab === 'service' }]" @click="activeTab = 'service'">
          📢 政策与资源
        </button>
        <button :class="['tab-btn', { active: activeTab === 'feedback' }]" @click="activeTab = 'feedback'; loadFeedbacks()">
          💬 反馈管理
          <span class="tab-badge" v-if="pendingFeedbackCount > 0">{{ pendingFeedbackCount }}</span>
        </button>
      </div>

      <!-- 政策与资源 Tab -->
      <div v-if="activeTab === 'service'">
        <div class="two-columns">
          <!-- 政策列表 -->
          <div class="card">
            <div class="card-header-row">
              <h3>📢 政策精准推送</h3>
              <div class="tag-filters">
                <button
                  v-for="tag in policyTags"
                  :key="tag"
                  :class="['tag-btn', { active: selectedTag === tag }]"
                  @click="selectedTag = tag; loadPolicies()"
                >{{ tag }}</button>
              </div>
            </div>
            <div v-if="loadingPolicy" class="mini-loading">加载中...</div>
            <div v-else class="policy-list">
              <div v-for="policy in policies" :key="policy.id" class="policy-item">
                <span class="policy-tag" :class="policy.tag">{{ policy.tag }}</span>
                <div class="policy-title">{{ policy.title }}</div>
                <div class="policy-desc">{{ policy.description }}</div>
                <div class="policy-date">📅 {{ policy.publishDate || policy.publish_date }}</div>
              </div>
              <div v-if="policies.length === 0" class="empty-tip">暂无政策数据</div>
            </div>
          </div>

          <!-- 服务资源列表 -->
          <div class="card">
            <h3>🗺️ 社区服务资源</h3>
            <div v-if="loadingResource" class="mini-loading">加载中...</div>
            <div v-else class="resource-list">
              <div v-for="resource in resources" :key="resource.id" class="resource-item">
                <div class="resource-icon">{{ getResourceIcon(resource) }}</div>
                <div class="resource-info">
                  <div class="resource-name">{{ resource.name }}</div>
                  <div class="resource-address">📍 {{ resource.address }}</div>
                  <div class="resource-phone">📞 {{ resource.phone }}</div>
                </div>
              </div>
              <div v-if="resources.length === 0" class="empty-tip">暂无资源数据</div>
            </div>
          </div>
        </div>

        <!-- 权益反馈 -->
        <div class="card feedback-card">
          <h3>💬 权益反馈</h3>
          <textarea v-model="feedbackContent" placeholder="请输入您的意见建议或权益诉求..." rows="4"></textarea>
          <div class="feedback-actions">
            <input type="text" v-model="feedbackContact" placeholder="联系方式（选填）">
            <button class="btn-submit" @click="submitFeedback" :disabled="submitting">
              {{ submitting ? '提交中...' : '提交反馈' }}
            </button>
          </div>
        </div>
      </div>

      <!-- 反馈管理 Tab -->
      <div v-if="activeTab === 'feedback'">
        <div class="card">
          <div class="card-header-row">
            <h3>💬 反馈列表</h3>
            <span class="table-count">共 {{ feedbacks.length }} 条</span>
          </div>
          <div v-if="loadingFeedback" class="mini-loading">加载中...</div>
          <div v-else>
            <div v-for="fb in feedbacks" :key="fb.id" class="feedback-row">
              <div class="feedback-content-area">
                <div class="feedback-text">{{ fb.content }}</div>
                <div class="feedback-meta">
                  <span v-if="fb.contact">📞 {{ fb.contact }}</span>
                  <span>🕐 {{ formatDate(fb.createTime || fb.create_time) }}</span>
                  <span :class="['fb-status', fb.status === 1 ? 'replied' : 'pending']">
                    {{ fb.status === 1 ? '已回复' : '待处理' }}
                  </span>
                </div>
                <div v-if="fb.reply" class="feedback-reply">
                  <span class="reply-label">回复：</span>{{ fb.reply }}
                </div>
              </div>
              <div class="feedback-ops" v-if="fb.status !== 1">
                <button class="btn-reply" @click="openReplyModal(fb)">回复</button>
              </div>
            </div>
            <div v-if="feedbacks.length === 0" class="empty-row">
              <div>暂无反馈记录</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 回复弹窗 -->
    <div v-if="showReplyModal" class="modal-overlay" @click.self="showReplyModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>💬 回复反馈</h3>
          <button class="close-btn" @click="showReplyModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="modal-fb-text">{{ currentFeedback?.content }}</div>
          <div class="form-group">
            <label>回复内容 *</label>
            <textarea v-model="replyContent" rows="4" placeholder="请输入回复内容..."></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showReplyModal = false">取消</button>
          <button class="save-btn" @click="confirmReply">提交回复</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { useMessage } from '@/composables/useMessage'

const msg = useMessage()
import {
  getPolicies as getPoliciesApi,
  getResources as getResourcesApi,
  getFeedbacks as getFeedbacksApi,
  submitFeedback as submitFeedbackApi,
  replyFeedback
} from '@/api/service'

const activeTab = ref('service')

// 政策
const policies = ref([])
const loadingPolicy = ref(false)
const policyTags = ['全部', '居住证', '就业', '教育', '医疗']
const selectedTag = ref('全部')

// 资源
const resources = ref([])
const loadingResource = ref(false)

// 反馈
const feedbacks = ref([])
const loadingFeedback = ref(false)
const feedbackContent = ref('')
const feedbackContact = ref('')
const submitting = ref(false)

// 回复弹窗
const showReplyModal = ref(false)
const currentFeedback = ref(null)
const replyContent = ref('')

// 资源类型 → 图标映射（兜底：数据库 icon 为空/??? 时使用）
const RESOURCE_ICON_MAP = {
  '医院': '🏥', '卫生服务中心': '🏥', '社区卫生': '🏥',
  '学校': '🏫', '幼儿园': '👶', '教育': '🏫',
  '派出所': '👮', '警务室': '👮', '公安': '👮',
  '银行': '🏦', '金融': '🏦',
  '超市': '🛒', '商场': '🏬', '购物': '🛒',
  '公交': '🚌', '地铁站': '🚇', '交通': '🚌',
  '公园': '🌳', '广场': '⛲', '休闲': '🌳',
  '养老院': '👴', '福利院': '❤️', '社保': '🛡️',
  '就业中心': '💼', '人才市场': '💼', '就业': '💼',
  '图书馆': '📚', '文化站': '📚', '文化': '📚',
}
const DEFAULT_RESOURCE_ICON = '🏢'

/** 根据资源 type/name/icon 字段获取图标，优先使用数据库值，为空时按类型映射 */
const getResourceIcon = (resource) => {
  // 1. 数据库有合法 icon 且不是乱码，直接用
  if (resource.icon && resource.icon !== '?' && !resource.icon.startsWith('?')) {
    return resource.icon
  }
  // 2. 按 type 匹配
  const typeStr = resource.type || ''
  for (const [key, icon] of Object.entries(RESOURCE_ICON_MAP)) {
    if (typeStr.includes(key)) return icon
  }
  // 3. 按 name 匹配
  const nameStr = resource.name || ''
  for (const [key, icon] of Object.entries(RESOURCE_ICON_MAP)) {
    if (nameStr.includes(key)) return icon
  }
  // 4. 兜底默认图标
  return DEFAULT_RESOURCE_ICON
}

const pendingFeedbackCount = computed(() => {
  return feedbacks.value.filter(f => f.status === 0).length
})

// 加载政策
const loadPolicies = async () => {
  loadingPolicy.value = true
  try {
    const tag = selectedTag.value === '全部' ? undefined : selectedTag.value
    const res = await getPoliciesApi(tag)
    if (res.code === 200) {
      policies.value = res.data || []
    } else {
      policies.value = []
    }
  } catch (e) {
    console.error('加载政策失败', e)
    policies.value = []
  } finally {
    loadingPolicy.value = false
  }
}

// 加载资源
const loadResources = async () => {
  loadingResource.value = true
  try {
    const res = await getResourcesApi()
    if (res.code === 200) {
      resources.value = res.data || []
    } else {
      resources.value = []
    }
  } catch (e) {
    console.error('加载资源失败', e)
    resources.value = []
  } finally {
    loadingResource.value = false
  }
}

// 加载反馈
const loadFeedbacks = async () => {
  loadingFeedback.value = true
  try {
    const res = await getFeedbacksApi()
    if (res.code === 200) {
      feedbacks.value = res.data || []
    } else {
      feedbacks.value = []
    }
  } catch (e) {
    console.error('加载反馈失败', e)
    feedbacks.value = []
  } finally {
    loadingFeedback.value = false
  }
}

// 提交反馈
const submitFeedback = async () => {
  if (!feedbackContent.value.trim()) {
    msg.warning('请输入反馈内容')
    return
  }
  submitting.value = true
  try {
    const res = await submitFeedbackApi(feedbackContent.value, feedbackContact.value)
    if (res.code === 200) {
      msg.success('反馈已提交，工作人员将在3个工作日内回复')
      feedbackContent.value = ''
      feedbackContact.value = ''
    } else {
      msg.error(res.message || '提交失败，请重试')
    }
  } catch (e) {
    console.error('提交反馈失败', e)
    msg.error('提交失败，请重试')
  } finally {
    submitting.value = false
  }
}

// 打开回复弹窗
const openReplyModal = (fb) => {
  currentFeedback.value = fb
  replyContent.value = ''
  showReplyModal.value = true
}

// 确认回复
const confirmReply = async () => {
  if (!replyContent.value.trim()) {
    msg.warning('请输入回复内容')
    return
  }
  try {
    const res = await replyFeedback(currentFeedback.value.id, replyContent.value)
    if (res.code === 200) {
      msg.success('回复成功')
      showReplyModal.value = false
      await loadFeedbacks()
    } else {
      msg.error(res.message || '回复失败')
    }
  } catch (e) {
    console.error('回复失败', e)
    msg.error('操作失败，请重试')
}
}

const formatDate = (dt) => {
  if (!dt) return '--'
  return String(dt).replace('T', ' ').substring(0, 16)
}

onMounted(() => {
  loadPolicies()
  loadResources()
  loadFeedbacks()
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

/* 标签页 */
.tab-bar {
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
  position: relative;
}

.tab-btn.active {
  background: #2c6b9e;
  border-color: #2c6b9e;
  color: white;
}

.tab-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  background: #e53e3e;
  color: white;
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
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
}

.card-header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eef2f6;
  flex-wrap: wrap;
  gap: 8px;
}

.card h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eef2f6;
}

.card-header-row h3 {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.table-count {
  font-size: 12px;
  color: #8a9bb0;
}

.tag-filters {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tag-btn {
  padding: 3px 10px;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  font-size: 12px;
  cursor: pointer;
  background: white;
  color: #5a6874;
}

.tag-btn.active {
  background: #2c6b9e;
  border-color: #2c6b9e;
  color: white;
}

.mini-loading {
  text-align: center;
  padding: 20px;
  color: #8a9bb0;
  font-size: 13px;
}

.policy-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.policy-item {
  padding: 12px;
  background: #f8fafc;
  border-radius: 10px;
}

.policy-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  margin-bottom: 8px;
}

.policy-tag.居住证 { background: #eef2ff; color: #2c6b9e; }
.policy-tag.就业 { background: #e6fffa; color: #38a169; }
.policy-tag.教育 { background: #feebc8; color: #ed8936; }
.policy-tag.医疗 { background: #fee2e2; color: #e53e3e; }

.policy-title {
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 6px;
}

.policy-desc {
  font-size: 12px;
  color: #7f8c8d;
  margin-bottom: 8px;
}

.policy-date {
  font-size: 11px;
  color: #a0aec0;
}

.resource-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.resource-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 10px;
}

.resource-icon {
  font-size: 28px;
}

.resource-info {
  flex: 1;
}

.resource-name {
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 4px;
}

.resource-address, .resource-phone {
  font-size: 11px;
  color: #7f8c8d;
  margin-top: 2px;
}

/* 反馈输入区 */
.feedback-card textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  font-size: 14px;
  resize: vertical;
  margin-bottom: 12px;
  box-sizing: border-box;
}

.feedback-actions {
  display: flex;
  gap: 12px;
}

.feedback-actions input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
}

.btn-submit {
  padding: 10px 24px;
  background: #2c6b9e;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 反馈管理列表 */
.feedback-row {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  padding: 16px 0;
  border-bottom: 1px solid #eef2f6;
}

.feedback-content-area {
  flex: 1;
}

.feedback-text {
  font-size: 14px;
  color: #2c3e50;
  margin-bottom: 8px;
  line-height: 1.6;
}

.feedback-meta {
  display: flex;
  gap: 16px;
  font-size: 11px;
  color: #a0aec0;
  margin-bottom: 8px;
}

.fb-status {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
}

.fb-status.replied { background: #e6fffa; color: #38a169; }
.fb-status.pending { background: #feebc8; color: #ed8936; }

.feedback-reply {
  font-size: 12px;
  color: #5a6874;
  background: #f8fafc;
  padding: 8px 12px;
  border-radius: 8px;
  border-left: 3px solid #2c6b9e;
}

.reply-label {
  color: #2c6b9e;
  font-weight: 600;
}

.feedback-ops {
  flex-shrink: 0;
}

.btn-reply {
  padding: 6px 16px;
  background: #2c6b9e;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
}

.empty-tip {
  text-align: center;
  padding: 20px;
  color: #a0aec0;
  font-size: 13px;
}

.empty-row {
  text-align: center;
  padding: 40px;
  color: #8a9bb0;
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
  max-width: 520px;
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

.modal-fb-text {
  font-size: 14px;
  color: #2c3e50;
  background: #f8fafc;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 16px;
  line-height: 1.6;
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

.form-group textarea {
  padding: 10px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  font-size: 14px;
  resize: vertical;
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
