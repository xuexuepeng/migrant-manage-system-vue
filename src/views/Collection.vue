<template>
  <div class="collection-page">
    <NavBar />
    <div class="collection-container">
      <div class="page-header">
        <h2>📝 信息采集与登记</h2>
        <p>多渠道信息采集 | 二维码扫码登记 | 身份证OCR识别 | 信息核实与补充</p>
      </div>

      <!-- 采集方式切换 -->
      <div class="method-tabs">
        <button 
          v-for="method in collectionMethods" 
          :key="method.id"
          :class="['method-tab', { active: activeMethod === method.id }]"
          @click="activeMethod = method.id"
        >
          <span class="method-icon">{{ method.icon }}</span>
          <span class="method-name">{{ method.name }}</span>
        </button>
      </div>

      <!-- 根据选择的采集方式显示不同内容 -->
      <div class="method-content">
        <!-- 1. 线上自主申报 -->
        <div v-if="activeMethod === 'online'" class="online-form-card">
          <div class="card-header">
            <span class="card-icon">📱</span>
            <h3>线上自主申报</h3>
            <span class="badge">流动人口自助登记</span>
          </div>
          <div class="form-wrapper">
            <div class="form-tip">
              💡 请填写真实信息，提交后社区工作人员将在3个工作日内核实
            </div>
            <CollectionForm 
              ref="onlineFormRef"
              :showOcr="true"
              @submit="handleOnlineSubmit"
            />
          </div>
        </div>

        <!-- 2. 线下扫码登记 -->
        <div v-if="activeMethod === 'scan'" class="scan-card">
          <div class="card-header">
            <span class="card-icon">📱</span>
            <h3>二维码扫码登记</h3>
            <span class="badge">扫码即登</span>
          </div>
          <div class="scan-content">
            <div class="qrcode-section">
              <div class="qrcode-preview" ref="qrcodeRef"></div>
              <div class="qrcode-info">
                <div class="qrcode-title">社区专属登记码</div>
                <div class="qrcode-desc">微信扫码，3步完成信息登记</div>
                <button class="download-btn" @click="downloadQRCode">下载二维码</button>
              </div>
            </div>
            <div class="scan-tip">
              <div class="tip-title">📌 使用说明</div>
              <ul>
                <li>1. 流动人口使用微信扫描上方二维码</li>
                <li>2. 自动跳转至信息登记页面</li>
                <li>3. 通过OCR识别身份证信息</li>
                <li>4. 补充手机号、住址等信息后提交</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- 3. 部门数据对接 -->
        <div v-if="activeMethod === 'department'" class="department-card">
          <div class="card-header">
            <span class="card-icon">🏛️</span>
            <h3>部门数据对接</h3>
            <span class="badge">公安 | 民政 | 卫健 | 教育</span>
          </div>
          <div class="department-content">
            <div class="dept-list">
              <div class="dept-item" v-for="dept in departments" :key="dept.name">
                <div class="dept-icon">{{ dept.icon }}</div>
                <div class="dept-info">
                  <div class="dept-name">{{ dept.name }}</div>
                  <div class="dept-status">
                    <span class="status-dot" :class="dept.status"></span>
                    {{ dept.status === 'connected' ? '已对接' : '待对接' }}
                  </div>
                </div>
                <div class="dept-stats">
                  <span class="stats-number">{{ dept.dataCount }}</span>
                  <span class="stats-label">条数据</span>
                </div>
                <button class="sync-btn" @click="syncDepartmentData(dept)">同步</button>
              </div>
            </div>
            <div class="sync-log">
              <div class="log-title">最近同步记录</div>
              <div class="log-list">
                <div v-for="log in syncLogs" :key="log.id" class="log-item">
                  <span class="log-time">{{ log.time }}</span>
                  <span class="log-dept">{{ log.department }}</span>
                  <span class="log-count">{{ log.count }}条</span>
                  <span class="log-status success">✓ 同步成功</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 4. Excel批量导入 -->
        <div v-if="activeMethod === 'excel'" class="excel-card">
          <div class="card-header">
            <span class="card-icon">📊</span>
            <h3>Excel批量导入</h3>
            <span class="badge">支持.xlsx .xls格式</span>
          </div>
          <div class="excel-content">
            <div class="upload-area" @click="triggerExcelUpload" @dragover.prevent @drop="handleExcelDrop">
              <input 
                type="file" 
                ref="excelInput" 
                accept=".xlsx,.xls,.csv" 
                @change="handleExcelUpload"
                style="display: none"
              />
              <div class="upload-icon">📁</div>
              <div class="upload-text">点击或拖拽Excel文件到此处</div>
              <div class="upload-hint">支持.xlsx、.xls、.csv格式，文件大小不超过10MB</div>
              <a href="#" class="download-template" @click.prevent="downloadTemplate">下载导入模板</a>
            </div>
            <div v-if="excelPreview.length > 0" class="preview-section">
              <div class="preview-header">
                <span>数据预览（前5条）</span>
                <button class="import-btn" @click="confirmImport">确认导入</button>
              </div>
              <table class="preview-table">
                <thead>
                  <tr>
                    <th>姓名</th>
                    <th>身份证号</th>
                    <th>手机号</th>
                    <th>居住地址</th>
                    <th>所属乡镇</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, idx) in excelPreview" :key="idx">
                    <td>{{ row.name }}</td>
                    <td>{{ maskIdCard(row.idNumber) }}</td>
                    <td>{{ row.phone }}</td>
                    <td>{{ row.address }}</td>
                    <td>{{ row.township }}</td>
                  </tr>
                </tbody>
              </table>
              <div class="import-stats">
                共 {{ excelData.length }} 条数据，准备导入
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 信息核实与补充区域 -->
      <div class="verify-card">
        <div class="card-header">
          <span class="card-icon">✅</span>
          <h3>信息核实与补充</h3>
          <span class="badge">待核实 {{ pendingVerifyCount }} 条</span>
        </div>
        <div class="verify-tabs">
          <button 
            v-for="tab in verifyTabs" 
            :key="tab.id"
            :class="['verify-tab', { active: activeVerifyTab === tab.id }]"
            @click="activeVerifyTab = tab.id"
          >
            {{ tab.name }}
            <span class="tab-count">{{ tab.count }}</span>
          </button>
        </div>
        <div class="verify-list">
          <div v-for="record in filteredVerifyRecords" :key="record.id" class="verify-item">
            <div class="verify-header">
              <div class="verify-name">{{ record.name }}</div>
              <div :class="['verify-status', record.status]">{{ getStatusText(record.status) }}</div>
            </div>
            <div class="verify-detail">
              <div class="detail-row">
                <span class="detail-label">身份证：</span>
                <span>{{ maskIdCard(record.idNumber) }}</span>
                <button class="copy-btn" @click="copyIdCard(record.idNumber)">复制</button>
              </div>
              <div class="detail-row">
                <span class="detail-label">手机号：</span>
                <span>{{ record.phone }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">居住地址：</span>
                <span>{{ record.address }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">经纬度：</span>
                <span>{{ record.lng }}, {{ record.lat }}</span>
                <button class="locate-btn" @click="locateOnMap(record)">📍 地图定位</button>
              </div>
              <div class="detail-row" v-if="record.needSupplement">
                <span class="detail-label">需补充信息：</span>
                <span class="supplement-hint">{{ record.supplementHint }}</span>
              </div>
            </div>
            <div class="verify-actions">
              <button class="btn-verify" @click="verifyRecord(record)">核实通过</button>
              <button class="btn-reject" @click="rejectRecord(record)">驳回</button>
              <button class="btn-supplement" @click="supplementInfo(record)">补充信息</button>
            </div>
          </div>
          <div v-if="filteredVerifyRecords.length === 0" class="empty-state">
            <div class="empty-icon">✅</div>
            <div>暂无待核实记录</div>
          </div>
        </div>
      </div>

      <!-- 最近登记记录 -->
      <div class="recent-card">
        <div class="card-header">
          <span class="card-icon">📋</span>
          <h3>最近登记记录</h3>
          <span class="recent-count">共 {{ recentTotal }} 条</span>
        </div>
        <div v-if="recentLoading" class="loading-mini">
          <div class="loading-spinner-small"></div>
          <span>加载中...</span>
        </div>
        <div v-else class="recent-table">
          <table>
            <thead>
              <tr>
                <th>姓名</th>
                <th>身份证号</th>
                <th>居住地址</th>
                <th>采集方式</th>
                <th>登记时间</th>
                <th>核实状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in recentRecords" :key="record.id">
                <td>{{ record.name }}</td>
                <td>{{ maskIdCard(record.idNumber) }}</td>
                <td>{{ record.address }}</td>
                <td>
                  <span class="method-badge">{{ record.method }}</span>
                </td>
                <td>{{ record.time }}</td>
                <td>
                  <span :class="['status-badge', record.verifyStatus]">
                    {{ getVerifyStatusText(record.verifyStatus) }}
                  </span>
                </td>
              </tr>
              <tr v-if="recentRecords.length === 0">
                <td colspan="6" style="text-align:center;padding:24px;color:#8a9bb0;">暂无登记记录</td>
              </tr>
            </tbody>
          </table>
        </div>
        <!-- 最近记录分页 -->
        <div v-if="!recentLoading && recentTotal > 0" class="pagination-wrapper">
          <div class="pagination-info">共 {{ recentTotal }} 条，每页
            <select v-model.number="recentPageSize" @change="recentPage=1;loadRecentRecords()" class="page-size-select">
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
            </select> 条
          </div>
          <div class="pagination-buttons">
            <button class="page-btn" :disabled="recentPage <= 1" @click="recentPage=1;loadRecentRecords()">首页</button>
            <button class="page-btn" :disabled="recentPage <= 1" @click="recentPage--;loadRecentRecords()">上一页</button>
            <span class="page-current">{{ recentPage }} / {{ Math.ceil(recentTotal / recentPageSize) || 1 }}</span>
            <button class="page-btn" :disabled="recentPage >= Math.ceil(recentTotal / recentPageSize)" @click="recentPage++;loadRecentRecords()">下一页</button>
            <button class="page-btn" :disabled="recentPage >= Math.ceil(recentTotal / recentPageSize)" @click="recentPage=Math.ceil(recentTotal/recentPageSize);loadRecentRecords()">末页</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import NavBar from '@/components/NavBar.vue'
import CollectionForm from '@/components/CollectionForm.vue'
import QRCode from 'qrcode'
import { getCollectionList } from '@/api/service'
import { useMessage } from '@/composables/useMessage'

const msg = useMessage()

const API_BASE = 'http://localhost:8080/api'

// 采集方式
const collectionMethods = [
  { id: 'online', name: '线上自主申报', icon: '📱' },
  { id: 'scan', name: '扫码登记', icon: '📷' },
  { id: 'department', name: '部门数据对接', icon: '🏛️' },
  { id: 'excel', name: 'Excel批量导入', icon: '📊' }
]
const activeMethod = ref('online')

// 部门对接数据
const departments = ref([
  { name: '公安局', icon: '👮', status: 'connected', dataCount: 28450 },
  { name: '民政局', icon: '🏥', status: 'connected', dataCount: 15620 },
  { name: '卫健局', icon: '🏥', status: 'pending', dataCount: 0 },
  { name: '教育局', icon: '🏫', status: 'pending', dataCount: 0 }
])

const syncLogs = ref([
  { id: 1, time: '2026-03-28 09:30', department: '公安局', count: 128 },
  { id: 2, time: '2026-03-28 08:15', department: '民政局', count: 56 },
  { id: 3, time: '2026-03-27 17:20', department: '公安局', count: 203 }
])

// Excel导入
const excelInput = ref(null)
const excelData = ref([])
const excelPreview = ref([])

// 信息核实
const pendingVerifyCount = ref(12)
const activeVerifyTab = ref('pending')
const verifyTabs = ref([
  { id: 'pending', name: '待核实', count: 12 },
  { id: 'verified', name: '已核实', count: 156 },
  { id: 'rejected', name: '已驳回', count: 8 }
])

const verifyRecords = ref([
  { 
    id: 1, name: '张明', idNumber: '610122199005151234', phone: '13812345678',
    address: '蓝关街道东街社区12号', lng: 109.322, lat: 34.152,
    status: 'pending', needSupplement: true, supplementHint: '缺少职业信息、文化程度'
  },
  { 
    id: 2, name: '李芳', idNumber: '610122198812203456', phone: '13987654321',
    address: '华胥镇工业园区3号', lng: 109.298, lat: 34.192,
    status: 'pending', needSupplement: false, supplementHint: ''
  },
  { 
    id: 3, name: '王建国', idNumber: '610122198503107890', phone: '15234567890',
    address: '汤峪镇温泉路8号', lng: 109.215, lat: 34.085,
    status: 'pending', needSupplement: true, supplementHint: '缺少家庭成员信息'
  }
])

const filteredVerifyRecords = computed(() => {
  if (activeVerifyTab.value === 'pending') {
    return verifyRecords.value.filter(r => r.status === 'pending')
  } else if (activeVerifyTab.value === 'verified') {
    return verifyRecords.value.filter(r => r.status === 'verified')
  } else {
    return verifyRecords.value.filter(r => r.status === 'rejected')
  }
})

// 最近登记记录（从API加载，支持分页）
const recentRecords = ref([])
const recentPage = ref(1)
const recentPageSize = ref(10)
const recentTotal = ref(0)
const recentLoading = ref(false)

// 加载最近登记记录
const loadRecentRecords = async () => {
  recentLoading.value = true
  try {
    const token = localStorage.getItem('token')
    const res = await getCollectionList({
      page: recentPage.value,
      pageSize: recentPageSize.value,
      keyword: ''
    })
    if (res.code === 200 && res.data) {
      // 后端返回的是 collection 记录，需要映射为前端展示格式
      const list = res.data.list || []
      recentRecords.value = list.map(item => ({
        id: item.id,
        name: item.name || '--',
        idNumber: item.idNumber || '',
        address: item.address || '--',
        method: item.method || '线上申报',
        time: item.collectionTime || item.createTime || '--',
        verifyStatus: item.verifyStatus === 0 ? 'pending' : (item.verifyStatus === 1 ? 'verified' : 'rejected')
      }))
      recentTotal.value = res.data.total || 0
    }
  } catch (error) {
    console.error('加载最近登记记录失败:', error)
  } finally {
    recentLoading.value = false
  }
}

// 二维码生成
const qrcodeRef = ref(null)

const generateQRCode = async () => {
  
  if (qrcodeRef.value) {
    // 生成统一登记二维码，跳转到申报页面
    const qrUrl = `${window.location.origin}/qrcode/apply?source=scan`
    try {
      const canvas = await QRCode.toCanvas(qrUrl, { width: 200, margin: 1 })
      qrcodeRef.value.innerHTML = ''
      qrcodeRef.value.appendChild(canvas)
    } catch (err) {
      console.error('二维码生成失败', err)
    }
  }


}

const downloadQRCode = () => {
  const canvas = qrcodeRef.value.querySelector('canvas')
  if (canvas) {
    const link = document.createElement('a')
    link.download = 'community_qrcode.png'
    link.href = canvas.toDataURL()
    link.click()
  }
}

// 线上申报提交
const onlineFormRef = ref(null)

const handleOnlineSubmit = (data) => {
  const newRecord = {
    id: recentRecords.value.length + 1,
    name: data.name,
    idNumber: data.idNumber,
    address: data.address,
    method: '线上申报',
    time: new Date().toLocaleString(),
    verifyStatus: 'pending'
  }
  recentRecords.value.unshift(newRecord)
  pendingVerifyCount.value++
  verifyRecords.value.unshift({
    id: Date.now(),
    name: data.name,
    idNumber: data.idNumber,
    phone: data.phone,
    address: data.address,
    lng: data.lng || 109.32,
    lat: data.lat || 34.15,
    status: 'pending',
    needSupplement: false
  })
  msg.success('提交成功！社区工作人员将在3个工作日内核实')
}

// Excel导入
const triggerExcelUpload = () => {
  excelInput.value.click()
}

const handleExcelUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return
  processExcelFile(file)
}

const handleExcelDrop = (event) => {
  event.preventDefault()
  const file = event.dataTransfer.files[0]
  if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.name.endsWith('.csv'))) {
    processExcelFile(file)
  } else {
    msg.warning('请上传Excel或CSV文件')
  }
}

const processExcelFile = (file) => {
  // 模拟Excel解析
  const mockData = [
    { name: '刘强', idNumber: '610122199205158888', phone: '13812345678', address: '蓝关街道新城路15号', township: '蓝关街道' },
    { name: '陈敏', idNumber: '610122198805209999', phone: '13987654321', address: '华胥镇工业园区8号', township: '华胥镇' },
    { name: '杨华', idNumber: '610122199003150001', phone: '15234567890', address: '汤峪镇温泉路22号', township: '汤峪镇' }
  ]
  excelData.value = mockData
  excelPreview.value = mockData.slice(0, 5)
}

const downloadTemplate = () => {
  msg.info('模板下载中...\n模板包含字段：姓名、身份证号、手机号、居住地址、所属乡镇')
}

const confirmImport = () => {
  if (excelData.value.length > 0) {
    excelData.value.forEach(item => {
      recentRecords.value.unshift({
        id: Date.now() + Math.random(),
        name: item.name,
        idNumber: item.idNumber,
        address: item.address,
        method: 'Excel导入',
        time: new Date().toLocaleString(),
        verifyStatus: 'pending'
      })
    })
    msg.success(`成功导入 ${excelData.value.length} 条数据`)
    excelData.value = []
    excelPreview.value = []
  }
}

// 部门数据同步
const syncDepartmentData = (dept) => {
  if (dept.status === 'pending') {
    msg.info(`正在与${dept.name}建立对接...`)
    setTimeout(() => {
      dept.status = 'connected'
      dept.dataCount = Math.floor(Math.random() * 10000)
      syncLogs.value.unshift({
        id: Date.now(),
        time: new Date().toLocaleString(),
        department: dept.name,
        count: dept.dataCount
      })
      msg.success(`${dept.name}数据对接成功！`)
    }, 1500)
  } else {
    msg.info(`正在同步${dept.name}数据...`)
    setTimeout(() => {
      const newCount = Math.floor(Math.random() * 500)
      dept.dataCount += newCount
      syncLogs.value.unshift({
        id: Date.now(),
        time: new Date().toLocaleString(),
        department: dept.name,
        count: newCount
      })
      msg.success(`同步完成，新增 ${newCount} 条数据`)
    }, 1000)
  }
}

// 信息核实操作
const getStatusText = (status) => {
  const map = { pending: '待核实', verified: '已核实', rejected: '已驳回' }
  return map[status]
}

const getVerifyStatusText = (status) => {
  const map = { pending: '待核实', verified: '已核实', rejected: '已驳回' }
  return map[status]
}

const verifyRecord = (record) => {
  record.status = 'verified'
  pendingVerifyCount.value--
  const recentRecord = recentRecords.value.find(r => r.idNumber === record.idNumber)
  if (recentRecord) recentRecord.verifyStatus = 'verified'
  msg.success(`已核实 ${record.name} 的信息`)
}

const rejectRecord = (record) => {
  record.status = 'rejected'
  pendingVerifyCount.value--
  const reason = prompt('请输入驳回原因：')
  if (reason) {
    msg.warning(`已驳回 ${record.name}，原因：${reason}`)
  }
}

const supplementInfo = (record) => {
  const supplementData = prompt('请输入需要补充的信息：\n格式：字段名:值（多个用逗号分隔）\n示例：职业:建筑业,文化程度:大专')
  if (supplementData) {
    record.needSupplement = false
    msg.success(`已补充 ${record.name} 的信息：${supplementData}`)
  }
}

const copyIdCard = (idCard) => {
  navigator.clipboard.writeText(idCard)
  msg.success('身份证号已复制')
}

const locateOnMap = (record) => {
  msg.info(`地图定位：${record.address}\n经纬度：${record.lng}, ${record.lat}`)
}

// 辅助函数
const maskIdCard = (idCard) => {
  if (!idCard) return ''
  return idCard.substring(0, 6) + '********' + idCard.substring(14)
}

onMounted(() => {
  generateQRCode()
  loadRecentRecords()
})
</script>

<style scoped>
.collection-page {
  min-height: 100vh;
  background: #f0f2f5;
}

.collection-container {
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

/* 采集方式选项卡 */
.method-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.method-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
  font-weight: 500;
  color: #5a6874;
}

.method-tab:hover {
  border-color: #2c6b9e;
  background: #f8fafc;
}

.method-tab.active {
  background: #2c6b9e;
  border-color: #2c6b9e;
  color: white;
}

.method-icon {
  font-size: 18px;
}

/* 卡片样式 */
.online-form-card,
.scan-card,
.department-card,
.excel-card,
.verify-card,
.recent-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px;
  background: #f8fafc;
  border-bottom: 1px solid #eef2f6;
}

.card-icon {
  font-size: 20px;
}

.card-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2d3d;
  margin: 0;
  flex: 1;
}

.badge {
  font-size: 11px;
  padding: 2px 8px;
  background: #eef2ff;
  color: #2c6b9e;
  border-radius: 20px;
}

/* 表单区域 */
.form-wrapper {
  padding: 20px;
}

.form-tip {
  background: #eef2ff;
  padding: 12px;
  border-radius: 8px;
  font-size: 13px;
  color: #2c6b9e;
  margin-bottom: 20px;
}

/* 扫码登记 */
.scan-content {
  padding: 20px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.qrcode-section {
  text-align: center;
}

.qrcode-preview {
  background: white;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  display: inline-block;
  margin-bottom: 16px;
}

.qrcode-info {
  text-align: center;
}

.qrcode-title {
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 4px;
}

.qrcode-desc {
  font-size: 12px;
  color: #8a9bb0;
  margin-bottom: 12px;
}

.download-btn {
  padding: 6px 16px;
  background: #f8fafc;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
}

.scan-tip {
  background: #f8fafc;
  border-radius: 10px;
  padding: 16px;
}

.tip-title {
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 12px;
}

.scan-tip ul {
  margin: 0;
  padding-left: 20px;
}

.scan-tip li {
  font-size: 13px;
  color: #5a6874;
  margin-bottom: 8px;
}

/* 部门对接 */
.department-content {
  padding: 20px;
}

.dept-list {
  margin-bottom: 24px;
}

.dept-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 10px;
  margin-bottom: 12px;
}

.dept-icon {
  font-size: 32px;
}

.dept-info {
  flex: 1;
}

.dept-name {
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 4px;
}

.status-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 6px;
}

.status-dot.connected {
  background: #38a169;
}

.status-dot.pending {
  background: #ed8936;
}

.dept-stats {
  text-align: center;
}

.stats-number {
  font-size: 20px;
  font-weight: 600;
  color: #2c6b9e;
}

.stats-label {
  font-size: 11px;
  color: #8a9bb0;
  margin-left: 4px;
}

.sync-btn {
  padding: 6px 16px;
  background: #2c6b9e;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
}

.sync-log {
  background: #f8fafc;
  border-radius: 10px;
  padding: 16px;
}

.log-title {
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 12px;
}

.log-list {
  max-height: 200px;
  overflow-y: auto;
}

.log-item {
  display: flex;
  gap: 16px;
  padding: 8px 0;
  border-bottom: 1px solid #eef2f6;
  font-size: 12px;
}

.log-time {
  color: #8a9bb0;
  width: 120px;
}

.log-dept {
  width: 80px;
  color: #1f2d3d;
}

.log-count {
  width: 80px;
  color: #2c6b9e;
}

.log-status {
  color: #38a169;
}

/* Excel导入 */
.excel-content {
  padding: 20px;
}

.upload-area {
  border: 2px dashed #e4e7ed;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 20px;
}

.upload-area:hover {
  border-color: #2c6b9e;
  background: #f8fafc;
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.upload-text {
  font-size: 14px;
  color: #2c3e50;
  margin-bottom: 8px;
}

.upload-hint {
  font-size: 12px;
  color: #8a9bb0;
  margin-bottom: 12px;
}

.download-template {
  font-size: 12px;
  color: #2c6b9e;
  text-decoration: none;
}

.preview-section {
  margin-top: 20px;
  border-top: 1px solid #eef2f6;
  padding-top: 20px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.import-btn {
  padding: 6px 16px;
  background: #2c6b9e;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.preview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.preview-table th,
.preview-table td {
  padding: 8px;
  text-align: left;
  border-bottom: 1px solid #eef2f6;
}

.preview-table th {
  background: #f8fafc;
  font-weight: 500;
}

.import-stats {
  margin-top: 12px;
  padding: 8px;
  background: #eef2ff;
  border-radius: 6px;
  font-size: 12px;
  text-align: center;
}

/* 信息核实区域 */
.verify-tabs {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  border-bottom: 1px solid #eef2f6;
}

.verify-tab {
  padding: 6px 16px;
  background: #f8fafc;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 13px;
  color: #5a6874;
  transition: all 0.2s;
}

.verify-tab.active {
  background: #2c6b9e;
  color: white;
}

.tab-count {
  margin-left: 4px;
  font-size: 11px;
}

.verify-list {
  padding: 20px;
}

.verify-item {
  background: #f8fafc;
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 16px;
  border-left: 3px solid #ed8936;
}

.verify-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.verify-name {
  font-weight: 600;
  font-size: 16px;
  color: #1f2d3d;
}

.verify-status {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 20px;
}

.verify-status.pending {
  background: #feebc8;
  color: #ed8936;
}

.verify-detail {
  margin-bottom: 16px;
}

.detail-row {
  font-size: 13px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.detail-label {
  width: 90px;
  color: #8a9bb0;
}

.copy-btn,
.locate-btn {
  padding: 2px 8px;
  background: #eef2ff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 11px;
  color: #2c6b9e;
}

.supplement-hint {
  color: #ed8936;
  font-size: 12px;
}

.verify-actions {
  display: flex;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid #eef2f6;
}

.btn-verify,
.btn-reject,
.btn-supplement {
  padding: 6px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
}

.btn-verify {
  background: #38a169;
  color: white;
}

.btn-reject {
  background: #e53e3e;
  color: white;
}

.btn-supplement {
  background: #ed8936;
  color: white;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #8a9bb0;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

/* 最近记录表格 */
.recent-table {
  overflow-x: auto;
  padding: 0 20px 20px 20px;
}

.recent-table table {
  width: 100%;
  border-collapse: collapse;
}

.recent-table th,
.recent-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eef2f6;
}

.recent-table th {
  font-weight: 600;
  color: #5a6874;
  font-size: 13px;
  background: #f8fafc;
}

.method-badge {
  display: inline-block;
  padding: 2px 8px;
  background: #eef2ff;
  border-radius: 12px;
  font-size: 11px;
  color: #2c6b9e;
}

.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
}

.status-badge.pending {
  background: #feebc8;
  color: #ed8936;
}

.status-badge.verified {
  background: #e6fffa;
  color: #38a169;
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

/* loading小状态 */
.loading-mini {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: 30px;
  color: #8a9bb0;
  font-size: 13px;
}

.loading-spinner-small {
  width: 18px;
  height: 18px;
  border: 2px solid #e4e7ed;
  border-top-color: #2c6b9e;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* 响应式 */
@media (max-width: 1024px) {
  .scan-content {
    grid-template-columns: 1fr;
  }
  
  .method-tabs {
    flex-wrap: wrap;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>