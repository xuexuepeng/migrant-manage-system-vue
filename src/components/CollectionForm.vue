<template>
  <div class="collection-form">
    <!-- OCR识别区域 -->
    <div class="ocr-section">
      <div class="ocr-header">
        <span class="ocr-title">📸 身份证OCR识别</span>
        <span class="ocr-hint">请分别上传正反面，点击确认识别</span>
      </div>
      
      <!-- 正反面选择按钮 -->
      <div class="ocr-side-select">
        <button 
          :class="['side-btn', { active: currentSide === 'front' }]"
          @click="switchSide('front')"
        >
          📄 身份证正面
          <span v-if="frontImage" class="uploaded-mark">✓</span>
        </button>
        <button 
          :class="['side-btn', { active: currentSide === 'back' }]"
          @click="switchSide('back')"
        >
          📄 身份证背面
          <span v-if="backImage" class="uploaded-mark">✓</span>
        </button>
      </div>
      
      <!-- 图片上传区域 -->
      <div class="ocr-upload" @click="triggerFileInput">
        <input 
          type="file" 
          ref="fileInput" 
          accept="image/*" 
          @change="handleImageUpload"
          style="display: none"
        />
        <div v-if="!currentImagePreview" class="upload-placeholder">
          <div class="upload-icon">📷</div>
          <div>点击上传身份证{{ currentSide === 'front' ? '正面' : '背面' }}照片</div>
          <div class="upload-tip">请选择清晰的{{ currentSide === 'front' ? '正面' : '背面' }}照片</div>
        </div>
        <div v-else class="image-preview">
          <img :src="currentImagePreview" alt="身份证预览" />
          <div class="image-overlay" @click.stop="removeCurrentImage">删除</div>
        </div>
      </div>
      
      <!-- 已上传图片状态 -->
      <div class="upload-status">
        <div class="status-item" :class="{ uploaded: frontImage }">
          <span>正面</span>
          <span>{{ frontImage ? '已上传' : '未上传' }}</span>
        </div>
        <div class="status-item" :class="{ uploaded: backImage }">
          <span>背面</span>
          <span>{{ backImage ? '已上传' : '未上传' }}</span>
        </div>
      </div>
      
      <!-- 确认识别按钮 -->
      <button 
        class="recognize-btn" 
        @click="startRecognition"
        :disabled="!canRecognize || isRecognizing"
      >
        {{ isRecognizing ? '识别中...' : '确认识别' }}
      </button>
      
      <div v-if="isRecognizing" class="recognizing">
        <div class="spinner"></div>
        <span>正在识别中...</span>
      </div>
      
      <!-- 正面识别结果 -->
      <div v-if="ocrResult && ocrResult.name" class="ocr-result">
        <div class="result-header">📄 正面识别结果</div>
        <div class="result-grid">
          <div class="result-item">姓名：{{ ocrResult.name }}</div>
          <div class="result-item">性别：{{ ocrResult.gender }}</div>
          <div class="result-item">民族：{{ ocrResult.nation }}</div>
          <div class="result-item">出生：{{ ocrResult.birth }}</div>
          <div class="result-item full">身份证号：{{ ocrResult.idNumber }}</div>
          <div class="result-item full">住址：{{ ocrResult.address }}</div>
        </div>
        <button class="apply-btn" @click="applyResult">应用到表单</button>
      </div>
      
      <!-- 背面识别结果 -->
      <div v-if="ocrBackResult && ocrBackResult.issueAuthority" class="ocr-result">
        <div class="result-header">📄 背面识别结果</div>
        <div class="result-grid">
          <div class="result-item full">签发机关：{{ ocrBackResult.issueAuthority }}</div>
          <div class="result-item full">有效期限：{{ formatValidPeriod(ocrBackResult.validPeriod) }}</div>
        </div>
      </div>
      
      <div v-if="ocrError" class="ocr-error">
        <span>❌ {{ ocrError }}</span>
      </div>
    </div>

    <!-- 信息登记表单 -->
    <div class="form-section">
      <div class="form-header">
        <span class="form-title">📋 基本信息</span>
        <span class="required-tip">*为必填项</span>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label>姓名 <span class="required">*</span></label>
          <input type="text" v-model="formData.name" placeholder="请输入姓名">
        </div>
        <div class="form-group">
          <label>性别</label>
          <select v-model="formData.gender">
            <option value="男">男</option>
            <option value="女">女</option>
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>民族</label>
          <input type="text" v-model="formData.nation" placeholder="请输入民族">
        </div>
        <div class="form-group">
          <label>出生日期</label>
          <input type="date" v-model="formData.birth" placeholder="YYYY-MM-DD">
        </div>
      </div>

      <div class="form-group">
        <label>身份证号码 <span class="required">*</span></label>
        <input type="text" v-model="formData.idNumber" placeholder="请输入18位身份证号码" maxlength="18">
      </div>

      <div class="form-group">
        <label>手机号码 <span class="required">*</span></label>
        <input type="tel" v-model="formData.phone" placeholder="请输入手机号码" maxlength="11">
      </div>

      <div class="form-group">
        <label>现居住地址 <span class="required">*</span></label>
        <input type="text" v-model="formData.address" placeholder="请输入详细居住地址">
        <div class="location-tip" @click="getCurrentLocation">
          <span>📍</span> 获取当前位置经纬度
        </div>
        <div v-if="formData.lng && formData.lat" class="location-info">
          经纬度：{{ formData.lng }}, {{ formData.lat }}
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>所属乡镇</label>
          <select v-model="formData.township">
            <option v-for="town in townships" :key="town" :value="town">{{ town }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>职业类型</label>
          <select v-model="formData.occupation">
            <option value="建筑业">建筑业</option>
            <option value="制造业">制造业</option>
            <option value="服务业">服务业</option>
            <option value="其他">其他</option>
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>文化程度</label>
          <select v-model="formData.education">
            <option value="小学及以下">小学及以下</option>
            <option value="初中">初中</option>
            <option value="高中/中专">高中/中专</option>
            <option value="大专">大专</option>
            <option value="本科及以上">本科及以上</option>
          </select>
        </div>
        <div class="form-group">
          <label>婚姻状况</label>
          <select v-model="formData.marriage">
            <option value="未婚">未婚</option>
            <option value="已婚">已婚</option>
            <option value="离异">离异</option>
          </select>
        </div>
      </div>

      <div class="form-actions">
        <button type="button" class="submit-btn" @click="submitForm">提交登记</button>
        <button type="button" class="reset-btn" @click="resetForm">重置</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'

const emit = defineEmits(['submit'])

// API基础地址
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

// 乡镇列表
const townships = [
  '蓝关街道', '三里镇', '洩湖镇', '华胥镇', '前卫镇', '汤峪镇', '焦岱镇',
  '玉山镇', '普化镇', '葛牌镇', '辋川镇', '蓝桥镇', '玉川镇', '灞源镇',
  '九间房镇', '厚镇', '三官庙镇', '安村镇', '孟村镇'
]

// 表单数据
const formData = reactive({
  name: '',
  gender: '男',
  nation: '',
  birth: '',
  idNumber: '',
  phone: '',
  address: '',
  lng: null,
  lat: null,
  township: '蓝关街道',
  occupation: '建筑业',
  education: '初中',
  marriage: '未婚'
})

// OCR相关
const fileInput = ref(null)
const currentSide = ref('front')  // front 或 back
const frontImage = ref(null)      // 正面图片文件
const backImage = ref(null)       // 背面图片文件
const frontPreview = ref(null)    // 正面预览URL
const backPreview = ref(null)     // 背面预览URL
const isRecognizing = ref(false)
const ocrResult = ref({})
const ocrBackResult = ref({})
const ocrError = ref('')

// 计算当前显示的预览图
const currentImagePreview = computed(() => {
  if (currentSide.value === 'front') {
    return frontPreview.value
  } else {
    return backPreview.value
  }
})

// 是否可以识别（正反面都已上传）
const canRecognize = computed(() => {
  return frontImage.value !== null && backImage.value !== null
})

// 获取Token
const getToken = () => {
  return localStorage.getItem('token')
}

// 切换正反面时不清除已有图片，只改变当前显示
const switchSide = (side) => {
  currentSide.value = side
}

// 清除所有识别结果和错误
const clearRecognitionResults = () => {
  ocrResult.value = {}
  ocrBackResult.value = {}
  ocrError.value = ''
  isRecognizing.value = false
}

// 触发文件上传
const triggerFileInput = () => {
  fileInput.value.click()
}

// 处理图片上传
const handleImageUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  // 验证文件类型
  if (!file.type.match('image.*')) {
    alert('请上传图片文件')
    return
  }

  // 验证文件大小（限制5MB）
  if (file.size > 5 * 1024 * 1024) {
    alert('图片大小不能超过5MB')
    return
  }

  // 创建预览URL
  const previewUrl = URL.createObjectURL(file)
  
  // 如果当前是正面，且已有正面图片，先清理旧的预览URL
  if (currentSide.value === 'front') {
    if (frontPreview.value) {
      URL.revokeObjectURL(frontPreview.value)
    }
    frontImage.value = file
    frontPreview.value = previewUrl
  } else {
    if (backPreview.value) {
      URL.revokeObjectURL(backPreview.value)
    }
    backImage.value = file
    backPreview.value = previewUrl
  }
  
  // 重新上传后清除识别结果
  clearRecognitionResults()
}

// 删除当前图片
const removeCurrentImage = () => {
  if (currentSide.value === 'front') {
    if (frontPreview.value) {
      URL.revokeObjectURL(frontPreview.value)
    }
    frontImage.value = null
    frontPreview.value = null
  } else {
    if (backPreview.value) {
      URL.revokeObjectURL(backPreview.value)
    }
    backImage.value = null
    backPreview.value = null
  }
  
  // 删除图片后清除识别结果
  clearRecognitionResults()
}

// 转换日期格式：将 "19900515" 或 "1990-05-15" 或 "1990年05月15日" 转换为 YYYY-MM-DD
const formatBirthDate = (birthStr) => {
  if (!birthStr) return ''
  
  // 去除所有非数字字符
  const numbers = birthStr.replace(/[^\d]/g, '')
  
  if (numbers.length === 8) {
    // 格式: YYYYMMDD
    return `${numbers.substring(0, 4)}-${numbers.substring(4, 6)}-${numbers.substring(6, 8)}`
  }
  
  if (numbers.length === 6) {
    // 格式: YYMMDD，假设是19xx年或20xx年
    const year = parseInt(numbers.substring(0, 2))
    const fullYear = year >= 50 ? `19${numbers.substring(0, 2)}` : `20${numbers.substring(0, 2)}`
    return `${fullYear}-${numbers.substring(2, 4)}-${numbers.substring(4, 6)}`
  }
  
  // 如果已经是 YYYY-MM-DD 格式，直接返回
  if (/^\d{4}-\d{2}-\d{2}$/.test(birthStr)) {
    return birthStr
  }
  
  return birthStr
}

// 格式化有效期限：将 "20200101-20300101" 或 "2020.01.01-2030.01.01" 转换为 "2020-01-01 至 2030-01-01"
const formatValidPeriod = (periodStr) => {
  if (!periodStr) return '--'
  
  // 去除空格
  periodStr = periodStr.trim()
  
  // 处理格式: 20200101-20300101
  if (/^\d{8}-\d{8}$/.test(periodStr)) {
    const start = periodStr.substring(0, 8)
    const end = periodStr.substring(9, 17)
    return `${start.substring(0, 4)}-${start.substring(4, 6)}-${start.substring(6, 8)} 至 ${end.substring(0, 4)}-${end.substring(4, 6)}-${end.substring(6, 8)}`
  }
  
  // 处理格式: 2020.01.01-2030.01.01
  if (/^\d{4}\.\d{2}\.\d{2}-\d{4}\.\d{2}\.\d{2}$/.test(periodStr)) {
    return periodStr.replace(/\./g, '-').replace('-', ' 至 ')
  }
  
  // 处理格式: 2020-01-01-2030-01-01
  if (/^\d{4}-\d{2}-\d{2}-\d{4}-\d{2}-\d{2}$/.test(periodStr)) {
    const parts = periodStr.split('-')
    return `${parts[0]}-${parts[1]}-${parts[2]} 至 ${parts[3]}-${parts[4]}-${parts[5]}`
  }
  
  // 如果已经是友好格式，直接返回
  if (periodStr.includes('至')) {
    return periodStr
  }
  
  return periodStr
}

// 开始识别
const startRecognition = async () => {
  if (!canRecognize.value) {
    alert('请先上传身份证正面和背面照片')
    return
  }
  
  // 开始识别前清除旧结果
  clearRecognitionResults()
  isRecognizing.value = true
  
  try {
    const token = getToken()
    if (!token) {
      ocrError.value = '请先登录'
      isRecognizing.value = false
      return
    }
    
    // 先识别正面
    const frontFormData = new FormData()
    frontFormData.append('image', frontImage.value)
    frontFormData.append('side', 'front')
    
    const frontResponse = await fetch(`${API_BASE}/ocr/idcard`, {
      method: 'POST',
      headers: {
        'Authorization': token
      },
      body: frontFormData
    })
    
    const frontResult = await frontResponse.json()
    
    if (frontResult.code === 200) {
      // 格式化出生日期
      if (frontResult.data.birth) {
        frontResult.data.birth = formatBirthDate(frontResult.data.birth)
      }
      ocrResult.value = frontResult.data
    } else {
      ocrError.value = `正面识别失败：${frontResult.message}`
      isRecognizing.value = false
      return
    }
    
    // 再识别背面
    const backFormData = new FormData()
    backFormData.append('image', backImage.value)
    backFormData.append('side', 'back')
    
    const backResponse = await fetch(`${API_BASE}/ocr/idcard`, {
      method: 'POST',
      headers: {
        'Authorization': token
      },
      body: backFormData
    })
    
    const backResult = await backResponse.json()
    
    if (backResult.code === 200) {
      ocrBackResult.value = backResult.data
    } else {
      ocrError.value = `背面识别失败：${backResult.message}`
      return
    }
    
  } catch (error) {
    console.error('OCR识别错误:', error)
    ocrError.value = '网络错误，请重试'
  } finally {
    isRecognizing.value = false
  }
}

// 应用正面OCR结果到表单
const applyResult = () => {
  if (ocrResult.value.name) formData.name = ocrResult.value.name
  if (ocrResult.value.gender) formData.gender = ocrResult.value.gender
  if (ocrResult.value.nation) formData.nation = ocrResult.value.nation
  if (ocrResult.value.birth) formData.birth = ocrResult.value.birth
  if (ocrResult.value.idNumber) formData.idNumber = ocrResult.value.idNumber
  if (ocrResult.value.address) formData.address = ocrResult.value.address
  
  alert('OCR识别结果已应用到表单，请核对信息后提交')
}

// 获取当前位置经纬度
const getCurrentLocation = () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        formData.lng = position.coords.longitude
        formData.lat = position.coords.latitude
        alert(`获取位置成功：${formData.lng}, ${formData.lat}`)
      },
      (error) => {
        alert('获取位置失败，请手动输入地址')
      }
    )
  } else {
    alert('浏览器不支持定位功能')
  }
}

// 重置表单
const resetForm = () => {
  formData.name = ''
  formData.gender = '男'
  formData.nation = ''
  formData.birth = ''
  formData.idNumber = ''
  formData.phone = ''
  formData.address = ''
  formData.lng = null
  formData.lat = null
  formData.township = '蓝关街道'
  formData.occupation = '建筑业'
  formData.education = '初中'
  formData.marriage = '未婚'
  
  // 重置所有OCR相关状态
  if (frontPreview.value) {
    URL.revokeObjectURL(frontPreview.value)
  }
  if (backPreview.value) {
    URL.revokeObjectURL(backPreview.value)
  }
  frontImage.value = null
  backImage.value = null
  frontPreview.value = null
  backPreview.value = null
  clearRecognitionResults()
  currentSide.value = 'front'
}

// 提交表单
const submitForm = () => {
  if (!formData.name || !formData.idNumber || !formData.phone || !formData.address) {
    alert('请填写带*的必填项')
    return
  }
  emit('submit', { ...formData })
  resetForm()
}
</script>

<style scoped>
.collection-form {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 24px;
}

/* OCR区域 */
.ocr-section {
  background: #f8fafc;
  border-radius: 12px;
  padding: 16px;
}

.ocr-header {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.ocr-title {
  font-weight: 600;
  color: #1f2d3d;
  display: block;
  margin-bottom: 4px;
}

.ocr-hint {
  font-size: 11px;
  color: #8a9bb0;
}

/* 正反面选择按钮 */
.ocr-side-select {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.side-btn {
  flex: 1;
  padding: 8px 12px;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
  position: relative;
}

.side-btn.active {
  background: #2c6b9e;
  border-color: #2c6b9e;
  color: white;
}

.uploaded-mark {
  position: absolute;
  top: -6px;
  right: -6px;
  background: #38a169;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ocr-upload {
  border: 2px dashed #e4e7ed;
  border-radius: 10px;
  cursor: pointer;
  overflow: hidden;
  margin-bottom: 16px;
}

.upload-placeholder {
  padding: 32px;
  text-align: center;
}

.upload-icon {
  font-size: 40px;
  margin-bottom: 8px;
}

.upload-tip {
  font-size: 11px;
  color: #8a9bb0;
  margin-top: 4px;
}

.image-preview {
  position: relative;
}

.image-preview img {
  width: 100%;
  height: auto;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: opacity 0.2s;
}

.image-preview:hover .image-overlay {
  opacity: 1;
}

/* 上传状态 */
.upload-status {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  padding: 8px;
  background: #f1f5f9;
  border-radius: 8px;
}

.status-item {
  flex: 1;
  display: flex;
  justify-content: space-between;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  background: white;
}

.status-item.uploaded {
  background: #e6fffa;
  color: #38a169;
}

/* 确认识别按钮 */
.recognize-btn {
  width: 100%;
  padding: 10px;
  background: #2c6b9e;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 16px;
  transition: all 0.2s;
}

.recognize-btn:hover:not(:disabled) {
  background: #1e4a6e;
}

.recognize-btn:disabled {
  background: #cbd5e0;
  cursor: not-allowed;
}

.recognizing {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 16px;
  background: #eef2ff;
  border-radius: 8px;
  margin-bottom: 16px;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #e4e7ed;
  border-top-color: #2c6b9e;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.ocr-result {
  background: white;
  border-radius: 10px;
  padding: 12px;
  border: 1px solid #e4e7ed;
  margin-bottom: 12px;
}

.result-header {
  font-weight: 600;
  color: #2c6b9e;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eef2f6;
}

.result-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
}

.result-item {
  font-size: 12px;
}

.result-item.full {
  grid-column: span 2;
}

.apply-btn {
  width: 100%;
  padding: 8px;
  background: #2c6b9e;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
}

.ocr-error {
  padding: 10px;
  background: #fee2e2;
  border-radius: 8px;
  color: #e53e3e;
  font-size: 12px;
  text-align: center;
}

/* 表单区域 */
.form-section {
  background: white;
  border-radius: 12px;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eef2f6;
}

.form-title {
  font-weight: 600;
  color: #1f2d3d;
}

.required-tip {
  font-size: 11px;
  color: #8a9bb0;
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

.required {
  color: #e53e3e;
}

.form-group input,
.form-group select {
  padding: 8px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  font-size: 14px;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #2c6b9e;
}

.location-tip {
  margin-top: 6px;
  font-size: 11px;
  color: #2c6b9e;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.location-info {
  margin-top: 4px;
  font-size: 11px;
  color: #38a169;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.submit-btn {
  flex: 1;
  padding: 10px;
  background: #2c6b9e;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}

.reset-btn {
  padding: 10px 24px;
  background: #f8fafc;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
}

@media (max-width: 1024px) {
  .collection-form {
    grid-template-columns: 1fr;
  }
}
</style>