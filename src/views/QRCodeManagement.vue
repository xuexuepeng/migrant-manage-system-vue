<!-- views/QRCodeManagement.vue -->
<template>
    <div class="qrcode-management">
      <el-card class="box-card">
        <template #header>
          <div class="card-header">
            <span>二维码登记管理</span>
            <el-button type="primary" @click="generateQRCode" :loading="generating">
              生成新二维码
            </el-button>
          </div>
        </template>
        
        <!-- 二维码展示区 -->
        <div v-if="currentQRCode" class="qrcode-display">
          <div class="qrcode-info">
            <h3>系统登记二维码</h3>
            <div class="qrcode-image">
              <img :src="currentQRCode.qrcodeImage" alt="系统登记二维码" />
            </div>
            <div class="qrcode-details">
              <p><strong>唯一标识：</strong>{{ currentQRCode.token }}</p>
              <p><strong>有效期至：</strong>{{ formatDate(currentQRCode.expireAt) }}</p>
              <p><strong>访问链接：</strong>{{ currentQRCode.qrcodeUrl }}</p>
            </div>
            <div class="action-buttons">
              <el-button type="success" @click="downloadQRCode">
                <el-icon><Download /></el-icon>
                下载二维码
              </el-button>
              <el-button @click="copyLink">
                <el-icon><CopyDocument /></el-icon>
                复制链接
              </el-button>
              <el-button type="warning" @click="refreshQRCode">
                <el-icon><Refresh /></el-icon>
                刷新二维码
              </el-button>
            </div>
          </div>
        </div>
        
        <!-- 历史二维码列表 -->
        <div class="qrcode-history">
          <h3>历史二维码记录</h3>
          <el-table :data="qrcodeList" stripe style="width: 100%">
            <el-table-column prop="token" label="唯一标识" width="280" />
            <el-table-column prop="created_at" label="生成时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column prop="expire_at" label="过期时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.expire_at) }}
              </template>
            </el-table-column>
            <el-table-column prop="scan_count" label="扫描次数" width="100" />
            <el-table-column prop="submission_count" label="提交次数" width="100" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button size="small" @click="viewSubmissions(row.token)">
                  查看申报
                </el-button>
                <el-button 
                  v-if="row.status === 'active'" 
                  size="small" 
                  type="danger"
                  @click="disableQRCode(row.token)"
                >
                  禁用
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-card>
      
      <!-- 申报记录查看对话框 -->
      <el-dialog v-model="submissionDialogVisible" title="申报记录" width="80%">
        <el-table :data="submissionList" stripe>
          <el-table-column prop="submitted_at" label="提交时间" width="180">
            <template #default="{ row }">
              {{ formatDate(row.submitted_at) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="审核状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getAuditStatusType(row.status)">
                {{ getAuditStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="{ row }">
              <el-button size="small" @click="viewSubmissionDetail(row)">
                查看详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-dialog>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Download, CopyDocument, Refresh } from '@element-plus/icons-vue'
  import request from '@/utils/request'
  
  const generating = ref(false)
  const currentQRCode = ref(null)
  const qrcodeList = ref([])
  const submissionDialogVisible = ref(false)
  const submissionList = ref([])
  
  // 生成二维码
  const generateQRCode = async () => {
    generating.value = true
    try {
      const res = await request.post('/api/qrcode/generate-registration-qrcode', {
        systemName: '管理系统登记',
        expireDays: 30
      })
      
      if (res.code === 200) {
        currentQRCode.value = res.data
        ElMessage.success('二维码生成成功')
        fetchQRCodeList()
      }
    } catch (error) {
      ElMessage.error('生成二维码失败')
    } finally {
      generating.value = false
    }
  }
  
  // 下载二维码
  const downloadQRCode = () => {
    if (!currentQRCode.value) return
    
    const link = document.createElement('a')
    link.download = `qrcode_${currentQRCode.value.token}.png`
    link.href = currentQRCode.value.qrcodeImage
    link.click()
    ElMessage.success('二维码下载成功')
  }
  
  // 复制链接
  const copyLink = async () => {
    if (!currentQRCode.value) return
    
    try {
      await navigator.clipboard.writeText(currentQRCode.value.qrcodeUrl)
      ElMessage.success('链接已复制到剪贴板')
    } catch (error) {
      ElMessage.error('复制失败')
    }
  }
  
  // 刷新二维码
  const refreshQRCode = () => {
    generateQRCode()
  }
  
  // 获取二维码列表
  const fetchQRCodeList = async () => {
    try {
      const res = await request.get('/api/qrcode/list')
      if (res.code === 200) {
        qrcodeList.value = res.data
      }
    } catch (error) {
      console.error('获取列表失败', error)
    }
  }
  
  // 查看申报记录
  const viewSubmissions = async (token) => {
    try {
      const res = await request.get(`/api/submission/list/${token}`)
      if (res.code === 200) {
        submissionList.value = res.data
        submissionDialogVisible.value = true
      }
    } catch (error) {
      ElMessage.error('获取申报记录失败')
    }
  }
  
  // 查看申报详情
  const viewSubmissionDetail = (submission) => {
    // 跳转到详情页或打开对话框
    console.log('查看详情:', submission)
  }
  
  // 禁用二维码
  const disableQRCode = async (token) => {
    try {
      await ElMessageBox.confirm('确定要禁用该二维码吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      
      const res = await request.put(`/api/qrcode/disable/${token}`)
      if (res.code === 200) {
        ElMessage.success('禁用成功')
        fetchQRCodeList()
      }
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('操作失败')
      }
    }
  }
  
  const formatDate = (date) => {
    if (!date) return '-'
    return new Date(date).toLocaleString('zh-CN')
  }
  
  const getStatusType = (status) => {
    const types = {
      active: 'success',
      expired: 'info',
      disabled: 'danger'
    }
    return types[status] || 'info'
  }
  
  const getStatusText = (status) => {
    const texts = {
      active: '有效',
      expired: '已过期',
      disabled: '已禁用'
    }
    return texts[status] || status
  }
  
  const getAuditStatusType = (status) => {
    const types = {
      pending: 'warning',
      reviewing: 'info',
      approved: 'success',
      rejected: 'danger'
    }
    return types[status] || 'info'
  }
  
  const getAuditStatusText = (status) => {
    const texts = {
      pending: '待审核',
      reviewing: '审核中',
      approved: '已通过',
      rejected: '已拒绝'
    }
    return texts[status] || status
  }
  
  onMounted(() => {
    fetchQRCodeList()
  })
  </script>
  
  <style scoped>
  .qrcode-management {
    padding: 20px;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .qrcode-display {
    margin-bottom: 30px;
    padding: 20px;
    background: #f5f7fa;
    border-radius: 8px;
  }
  
  .qrcode-info {
    text-align: center;
  }
  
  .qrcode-image {
    margin: 20px 0;
  }
  
  .qrcode-image img {
    width: 250px;
    height: 250px;
    border: 2px solid #ddd;
    border-radius: 8px;
    padding: 10px;
    background: white;
  }
  
  .qrcode-details {
    text-align: left;
    margin: 20px 0;
    padding: 15px;
    background: white;
    border-radius: 4px;
  }
  
  .action-buttons {
    display: flex;
    gap: 10px;
    justify-content: center;
    margin-top: 20px;
  }
  
  .qrcode-history {
    margin-top: 30px;
  }
  </style>