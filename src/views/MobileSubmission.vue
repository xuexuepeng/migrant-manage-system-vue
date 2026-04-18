<!-- views/MobileSubmission.vue -->
<template>
    <div class="mobile-submission">
      <!-- 微信环境检测 -->
      <div v-if="!isWechat" class="wechat-tip">
        <el-icon><Iphone /></el-icon>
        <h3>请在微信中打开</h3>
        <p>请使用微信扫描二维码访问此页面</p>
      </div>
      
      <div v-else-if="loading" class="loading-container">
        <el-icon class="is-loading"><Loading /></el-icon>
        <p>加载中...</p>
      </div>
      
      <div v-else-if="invalidQRCode" class="error-container">
        <el-icon><CircleClose /></el-icon>
        <h3>二维码无效</h3>
        <p>{{ errorMessage }}</p>
      </div>
      
      <div v-else class="submission-form">
        <div class="form-header">
          <h2>信息采集申报</h2>
          <p>请填写以下信息完成登记</p>
        </div>
        
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          label-width="100px"
          label-position="top"
        >
          <el-form-item label="姓名" prop="name" required>
            <el-input v-model="formData.name" placeholder="请输入姓名" />
          </el-form-item>
          
          <el-form-item label="联系电话" prop="phone" required>
            <el-input v-model="formData.phone" placeholder="请输入联系电话" />
          </el-form-item>
          
          <el-form-item label="身份证号" prop="idCard" required>
            <el-input v-model="formData.idCard" placeholder="请输入身份证号" />
          </el-form-item>
          
          <el-form-item label="申报类型" prop="type" required>
            <el-select v-model="formData.type" placeholder="请选择申报类型" style="width: 100%">
              <el-option label="个人申报" value="personal" />
              <el-option label="企业申报" value="company" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="申报内容" prop="content" required>
            <el-input
              v-model="formData.content"
              type="textarea"
              :rows="5"
              placeholder="请详细描述申报内容"
            />
          </el-form-item>
          
          <el-form-item label="附件上传" prop="attachments">
            <el-upload
              ref="uploadRef"
              action="/api/submission/upload"
              :on-success="handleUploadSuccess"
              :on-error="handleUploadError"
              :before-upload="beforeUpload"
              :file-list="fileList"
              :limit="5"
              multiple
            >
              <el-button type="primary">选择文件</el-button>
              <template #tip>
                <div class="el-upload__tip">
                  支持上传图片、PDF、Word文档，单个文件不超过10MB
                </div>
              </template>
            </el-upload>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" @click="handleSubmit" :loading="submitting" size="large" style="width: 100%">
              提交申报
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue'
  import { useRoute } from 'vue-router'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Iphone, Loading, CircleClose } from '@element-plus/icons-vue'
  import request from '@/utils/request'
  
  const route = useRoute()
  const formRef = ref(null)
  const loading = ref(true)
  const submitting = ref(false)
  const invalidQRCode = ref(false)
  const errorMessage = ref('')
  const isWechat = ref(false)
  const token = ref('')
  const fileList = ref([])
  
  const formData = ref({
    name: '',
    phone: '',
    idCard: '',
    type: '',
    content: ''
  })
  
  const formRules = {
    name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
    phone: [
      { required: true, message: '请输入联系电话', trigger: 'blur' },
      { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
    ],
    idCard: [
      { required: true, message: '请输入身份证号', trigger: 'blur' },
      { pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/, message: '请输入正确的身份证号', trigger: 'blur' }
    ],
    type: [{ required: true, message: '请选择申报类型', trigger: 'change' }],
    content: [{ required: true, message: '请输入申报内容', trigger: 'blur' }]
  }
  
  // 检测微信环境
  const checkWechat = () => {
    const ua = navigator.userAgent.toLowerCase()
    isWechat.value = ua.includes('micromessenger')
  }
  
  // 验证二维码
  const validateQRCode = async () => {
    const urlToken = route.params.token
    if (!urlToken) {
      invalidQRCode.value = true
      errorMessage.value = '无效的二维码链接'
      loading.value = false
      return
    }
    
    token.value = urlToken
    
    try {
      const res = await request.get(`/api/submission/form-config/${token.value}`)
      if (res.code === 200) {
        // 二维码有效，可以加载表单配置
        loading.value = false
      } else {
        invalidQRCode.value = true
        errorMessage.value = res.message || '二维码已失效'
        loading.value = false
      }
    } catch (error) {
      invalidQRCode.value = true
      errorMessage.value = '二维码验证失败，请重试'
      loading.value = false
    }
  }
  
  // 文件上传前验证
  const beforeUpload = (file) => {
    const isLt10M = file.size / 1024 / 1024 < 10
    if (!isLt10M) {
      ElMessage.error('文件大小不能超过10MB')
      return false
    }
    return true
  }
  
  const handleUploadSuccess = (response, file) => {
    fileList.value.push(response.data)
    ElMessage.success(`${file.name} 上传成功`)
  }
  
  const handleUploadError = (error) => {
    ElMessage.error('文件上传失败')
  }
  
  // 提交表单
  const handleSubmit = async () => {
    if (!formRef.value) return
    
    await formRef.value.validate(async (valid) => {
      if (!valid) return
      
      submitting.value = true
      
      try {
        // 获取微信用户信息（需要后端配合获取openid）
        const submitData = {
          token: token.value,
          formData: formData.value,
          attachments: fileList.value
        }
        
        const res = await request.post('/api/submission/submit', submitData)
        
        if (res.code === 200) {
          ElMessageBox.alert(
            '您的申报信息已成功提交，请等待审核结果通知。',
            '提交成功',
            {
              confirmButtonText: '确定',
              callback: () => {
                // 可以关闭页面或跳转到结果页
                window.close()
              }
            }
          )
        } else {
          ElMessage.error(res.message || '提交失败')
        }
      } catch (error) {
        ElMessage.error('提交失败，请重试')
      } finally {
        submitting.value = false
      }
    })
  }
  
  onMounted(() => {
    checkWechat()
    if (isWechat.value) {
      validateQRCode()
    } else {
      loading.value = false
    }
  })
  </script>
  
  <style scoped>
  .mobile-submission {
    min-height: 100vh;
    background: #f5f5f5;
  }
  
  .wechat-tip,
  .loading-container,
  .error-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    text-align: center;
    padding: 20px;
  }
  
  .wechat-tip .el-icon,
  .error-container .el-icon {
    font-size: 80px;
    color: #909399;
    margin-bottom: 20px;
  }
  
  .loading-container .el-icon {
    font-size: 40px;
    margin-bottom: 20px;
  }
  
  .submission-form {
    padding: 20px;
    background: white;
    border-radius: 8px;
    margin: 20px;
  }
  
  .form-header {
    text-align: center;
    margin-bottom: 30px;
    padding-bottom: 20px;
    border-bottom: 1px solid #eee;
  }
  
  .form-header h2 {
    color: #409eff;
    margin-bottom: 10px;
  }
  
  .form-header p {
    color: #909399;
    font-size: 14px;
  }
  
  :deep(.el-form-item__label) {
    font-weight: 500;
    margin-bottom: 8px;
  }
  
  :deep(.el-upload__tip) {
    font-size: 12px;
    color: #909399;
  }
  </style>