<template>
    <div class="mobile-collection-page">
      <!-- 加载中 -->
      <div v-if="isLoading" class="loading-mask">
        <div class="loading-spinner" />
        <div class="loading-text">正在加载...</div>
      </div>
  
      <!-- 表单页面 -->
      <template v-else-if="!isSubmitted">
        <!-- 头部 -->
        <header class="mobile-header">
          <div class="header-icon">📝</div>
          <div class="header-title">流动人口信息登记</div>
          <div class="header-subtitle">{{ communityName }} | 扫码快速填报</div>
        </header>
  
        <!-- 步骤条 -->
        <div class="steps-bar">
          <div 
            v-for="(step, index) in steps" 
            :key="index"
            :class="['step-item', { 
              active: currentStep === index, 
              completed: currentStep > index 
            }]"
          >
            <div class="step-num">
              <template v-if="currentStep > index">✓</template>
              <template v-else>{{ index + 1 }}</template>
            </div>
            <div class="step-label">{{ step }}</div>
          </div>
        </div>
  
        <main class="mobile-content">
          <!-- 提示 -->
          <div class="tips-box">
            <div class="tips-title">💡 填写说明</div>
            <div class="tips-content">
              请确保填写的信息真实有效，身份证信息可通过拍照自动识别，我们将在3个工作日内完成审核。
            </div>
          </div>
  
          <!-- 步骤1: 身份证识别 -->
          <div v-if="currentStep === 0" class="slide-up-enter-active">
            <div class="idcard-section">
              <div class="section-title">
                <div class="section-icon">🆔</div>
                身份证识别
              </div>
              
              <div class="idcard-upload">
                <!-- 人像面 -->
                <div 
                  class="upload-box" 
                  :class="{ 'has-image': idCardFront }"
                  @click="triggerUpload('front')"
                >
                  <img 
                    v-if="idCardFront" 
                    :src="idCardFront" 
                    class="upload-preview"
                  >
                  <template v-else>
                    <div class="upload-icon">👤</div>
                    <div class="upload-text">身份证人像面</div>
                    <div class="upload-hint">点击拍照/上传</div>
                  </template>
                  <button 
                    v-if="idCardFront" 
                    class="upload-remove"
                    @click.stop="removeImage('front')"
                  >×</button>
                  <input 
                    ref="frontInput"
                    type="file" 
                    accept="image/*" 
                    capture="environment"
                    class="upload-input"
                    @change="handleImageUpload($event, 'front')"
                  >
                </div>
  
                <!-- 国徽面 -->
                <div 
                  class="upload-box" 
                  :class="{ 'has-image': idCardBack }"
                  @click="triggerUpload('back')"
                >
                  <img 
                    v-if="idCardBack" 
                    :src="idCardBack" 
                    class="upload-preview"
                  >
                  <template v-else>
                    <div class="upload-icon">🏛️</div>
                    <div class="upload-text">身份证国徽面</div>
                    <div class="upload-hint">点击拍照/上传</div>
                  </template>
                  <button 
                    v-if="idCardBack" 
                    class="upload-remove"
                    @click.stop="removeImage('back')"
                  >×</button>
                  <input 
                    ref="backInput"
                    type="file" 
                    accept="image/*"
                    capture="environment" 
                    class="upload-input"
                    @change="handleImageUpload($event, 'back')"
                  >
                </div>
              </div>
  
              <button 
                class="ocr-btn" 
                :disabled="!idCardFront || !idCardBack || isOcrLoading"
                @click="startOCR"
              >
                <span v-if="isOcrLoading" class="ocr-loading" />
                <span>{{ isOcrLoading ? '识别中...' : '🔍 开始识别身份证信息' }}</span>
              </button>
            </div>
  
            <!-- 手动填写入口 -->
            <div class="manual-entry">
              <a href="#" @click.prevent="currentStep = 1">
                跳过识别，手动填写 →
              </a>
            </div>
          </div>
  
          <!-- 步骤2: 基本信息 -->
          <div v-if="currentStep === 1" class="slide-up-enter-active">
            <div class="form-section">
              <div class="section-title">
                <div class="section-icon">👤</div>
                基本信息
              </div>
  
              <div class="form-group">
                <label class="form-label">
                  姓名<span class="required">*</span>
                </label>
                <input 
                  v-model="form.name"
                  type="text" 
                  class="form-input"
                  placeholder="请输入真实姓名"
                >
              </div>
  
              <div class="form-group">
                <label class="form-label">
                  身份证号<span class="required">*</span>
                </label>
                <input 
                  v-model="form.idNumber"
                  type="text" 
                  class="form-input"
                  placeholder="请输入18位身份证号"
                  maxlength="18"
                >
              </div>
  
              <div class="form-group">
                <label class="form-label">
                  性别<span class="required">*</span>
                </label>
                <select v-model="form.gender" class="form-select">
                  <option value="">请选择</option>
                  <option value="male">男</option>
                  <option value="female">女</option>
                </select>
              </div>
  
              <div class="form-group">
                <label class="form-label">
                  民族<span class="required">*</span>
                </label>
                <select v-model="form.ethnicity" class="form-select">
                  <option value="">请选择</option>
                  <option v-for="nation in nations" :key="nation" :value="nation">
                    {{ nation }}
                  </option>
                </select>
              </div>
  
              <div class="form-group">
                <label class="form-label">
                  出生日期<span class="required">*</span>
                </label>
                <input 
                  v-model="form.birthDate"
                  type="date" 
                  class="form-input"
                >
              </div>
            </div>
  
            <div class="form-section">
              <div class="section-title">
                <div class="section-icon">📞</div>
                联系方式
              </div>
  
              <div class="form-group">
                <label class="form-label">
                  手机号码<span class="required">*</span>
                </label>
                <input 
                  v-model="form.phone"
                  type="tel" 
                  class="form-input"
                  placeholder="请输入11位手机号"
                  maxlength="11"
                >
              </div>
  
              <div class="form-group">
                <label class="form-label">备用电话</label>
                <input 
                  v-model="form.backupPhone"
                  type="tel" 
                  class="form-input"
                  placeholder="选填"
                >
              </div>
            </div>
          </div>
  
          <!-- 步骤3: 居住信息 -->
          <div v-if="currentStep === 2" class="slide-up-enter-active">
            <div class="form-section">
              <div class="section-title">
                <div class="section-icon">🏠</div>
                居住信息
              </div>
  
              <div class="form-group">
                <label class="form-label">
                  所属乡镇/街道<span class="required">*</span>
                </label>
                <div class="address-picker">
                  <select v-model="form.township" class="form-select">
                    <option value="">选择乡镇</option>
                    <option v-for="town in townships" :key="town" :value="town">
                      {{ town }}
                    </option>
                  </select>
                  <select v-model="form.community" class="form-select">
                    <option value="">选择社区/村</option>
                    <option v-for="comm in communities" :key="comm" :value="comm">
                      {{ comm }}
                    </option>
                  </select>
                </div>
              </div>
  
              <div class="form-group">
                <label class="form-label">
                  详细居住地址<span class="required">*</span>
                </label>
                <textarea 
                  v-model="form.address"
                  class="form-textarea"
                  placeholder="请输入门牌号、楼栋、单元等详细信息"
                  rows="3"
                />
              </div>
  
              <div class="form-group">
                <label class="form-label">地图定位</label>
                <div class="location-box" @click="getLocation">
                  <div class="location-icon">📍</div>
                  <div class="location-info">
                    <div class="location-text">
                      {{ form.location ? '已获取位置' : '点击获取当前位置' }}
                    </div>
                    <div v-if="form.location" class="location-coords">
                      {{ form.location.lat.toFixed(6) }}, {{ form.location.lng.toFixed(6) }}
                    </div>
                  </div>
                  <button class="location-btn" @click.stop="getLocation">
                    {{ form.location ? '重新定位' : '定位' }}
                  </button>
                </div>
              </div>
  
              <div class="form-group">
                <label class="form-label">
                  居住类型<span class="required">*</span>
                </label>
                <select v-model="form.residenceType" class="form-select">
                  <option value="">请选择</option>
                  <option value="rent">租赁房屋</option>
                  <option value="own">自有房屋</option>
                  <option value="work">单位宿舍</option>
                  <option value="family">亲属家中</option>
                  <option value="other">其他</option>
                </select>
              </div>
  
              <div class="form-group">
                <label class="form-label">
                  来本地日期<span class="required">*</span>
                </label>
                <input 
                  v-model="form.arrivalDate"
                  type="date" 
                  class="form-input"
                >
              </div>
            </div>
  
            <div class="form-section">
              <div class="section-title">
                <div class="section-icon">💼</div>
                工作信息
              </div>
  
              <div class="form-group">
                <label class="form-label">职业</label>
                <input 
                  v-model="form.occupation"
                  type="text" 
                  class="form-input"
                  placeholder="请输入职业"
                >
              </div>
  
              <div class="form-group">
                <label class="form-label">工作单位</label>
                <input 
                  v-model="form.workplace"
                  type="text" 
                  class="form-input"
                  placeholder="请输入工作单位（选填）"
                >
              </div>
            </div>
          </div>
        </main>
  
        <!-- 底部操作栏 -->
        <div class="submit-bar">
          <button 
            v-if="currentStep > 0"
            class="draft-btn"
            @click="currentStep--"
          >
            上一步
          </button>
          <button 
            v-if="currentStep < 2"
            class="submit-btn"
            :disabled="!validateCurrentStep"
            @click="nextStep"
          >
            下一步
          </button>
          <button 
            v-else
            class="submit-btn"
            :disabled="isSubmitting"
            @click="submitForm"
          >
            {{ isSubmitting ? '提交中...' : '提交登记' }}
          </button>
        </div>
      </template>
  
      <!-- 成功页面 -->
      <div v-else class="success-page">
        <div class="success-icon">✓</div>
        <h2 class="success-title">登记提交成功！</h2>
        <p class="success-desc">
          您的信息已提交至{{ communityName }}<br>
          工作人员将在3个工作日内完成核实
        </p>
        
        <div class="success-info">
          <div class="info-row">
            <span class="info-label">登记编号</span>
            <span class="info-value">{{ submitResult.code }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">提交时间</span>
            <span class="info-value">{{ submitResult.time }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">审核状态</span>
            <span class="info-value" style="color: #ed8936;">待核实</span>
          </div>
        </div>
  
        <button class="back-btn" @click="resetForm">
          继续登记下一位
        </button>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, computed, onMounted } from 'vue'
  import { useRoute } from 'vue-router'
  import { useMessage } from '@/composables/useMessage'

  const msg = useMessage()
  const route = useRoute()
  
  // 状态
  const isLoading = ref(true)
  const isSubmitted = ref(false)
  const isSubmitting = ref(false)
  const currentStep = ref(0)
  const communityName = ref('蓝田县流动人口服务中心')
  
  // 身份证图片
  const idCardFront = ref('')
  const idCardBack = ref('')
  const frontInput = ref(null)
  const backInput = ref(null)
  const isOcrLoading = ref(false)
  
  // 步骤
  const steps = ['身份证识别', '基本信息', '居住信息']
  
  // 民族列表
  const nations = [
    '汉族', '满族', '蒙古族', '回族', '藏族', '维吾尔族', '苗族', '彝族', '壮族', '布依族',
    '侗族', '瑶族', '白族', '土家族', '哈尼族', '哈萨克族', '傣族', '黎族', '傈僳族', '佤族',
    '畲族', '高山族', '拉祜族', '水族', '东乡族', '纳西族', '景颇族', '柯尔克孜族', '土族', '达斡尔族',
    '仫佬族', '羌族', '布朗族', '撒拉族', '毛南族', '仡佬族', '锡伯族', '阿昌族', '普米族', '朝鲜族',
    '塔吉克族', '怒族', '乌孜别克族', '俄罗斯族', '鄂温克族', '德昂族', '保安族', '裕固族', '京族', '塔塔尔族',
    '独龙族', '鄂伦春族', '赫哲族', '门巴族', '珞巴族', '基诺族'
  ]
  
  // 乡镇和社区数据
  const townships = ['蓝关街道', '华胥镇', '汤峪镇', '三里镇', '普化镇', '玉山镇']
  const communities = ['东街社区', '西街社区', '新城社区', '工业园社区', '温泉社区', '其他']
  
  // 表单数据
  const form = ref({
    name: '',
    idNumber: '',
    gender: '',
    ethnicity: '',
    birthDate: '',
    phone: '',
    backupPhone: '',
    township: '',
    community: '',
    address: '',
    location: null,
    residenceType: '',
    arrivalDate: '',
    occupation: '',
    workplace: ''
  })
  
  // 提交结果
  const submitResult = ref({
    code: '',
    time: ''
  })
  
  // 计算属性：当前步骤验证
  const validateCurrentStep = computed(() => {
    if (currentStep.value === 0) {
      return true
    } else if (currentStep.value === 1) {
      return form.value.name && 
             form.value.idNumber.length === 18 && 
             form.value.gender && 
             form.value.ethnicity && 
             form.value.birthDate &&
             form.value.phone.length === 11
    } else if (currentStep.value === 2) {
      return form.value.township && 
             form.value.community && 
             form.value.address &&
             form.value.residenceType &&
             form.value.arrivalDate
    }
    return false
  })
  
  // 触发上传
  const triggerUpload = (type) => {
    if (type === 'front') {
      frontInput.value.click()
    } else {
      backInput.value.click()
    }
  }
  
  // 处理图片上传
  const handleImageUpload = (event, type) => {
    const file = event.target.files[0]
    if (!file) return
  
    // 预览
    const reader = new FileReader()
    reader.onload = (e) => {
      if (type === 'front') {
        idCardFront.value = e.target.result
      } else {
        idCardBack.value = e.target.result
      }
    }
    reader.readAsDataURL(file)
  }
  
  // 移除图片
  const removeImage = (type) => {
    if (type === 'front') {
      idCardFront.value = ''
      frontInput.value.value = ''
    } else {
      idCardBack.value = ''
      backInput.value.value = ''
    }
  }
  
  // OCR识别（模拟）
  const startOCR = async () => {
    isOcrLoading.value = true
    
    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // 模拟识别结果
    form.value = {
      ...form.value,
      name: '张明',
      idNumber: '610122199005151234',
      gender: 'male',
      ethnicity: '汉族',
      birthDate: '1990-05-15'
    }
    
    isOcrLoading.value = false
    currentStep.value = 1
    
    // 提示成功
    msg.success('身份证识别成功！请核对信息')
  }
  
  // 下一步
  const nextStep = () => {
    if (validateCurrentStep.value) {
      currentStep.value++
    }
  }
  
  // 获取地理位置
  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          form.value.location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }
          msg.success('位置获取成功！')
        },
        (error) => {
          msg.error('无法获取位置，请检查定位权限')
        }
      )
    } else {
      msg.warning('您的设备不支持地理定位')
    }
  }
  
  // 提交表单
  const submitForm = async () => {
    if (!validateCurrentStep.value) return
    
    isSubmitting.value = true
    
    // 模拟API提交
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    submitResult.value = {
      code: 'LD' + Date.now().toString().slice(-8),
      time: new Date().toLocaleString('zh-CN')
    }
    
    isSubmitting.value = false
    isSubmitted.value = true
  }
  
  // 重置表单
  const resetForm = () => {
    isSubmitted.value = false
    currentStep.value = 0
    idCardFront.value = ''
    idCardBack.value = ''
    form.value = {
      name: '',
      idNumber: '',
      gender: '',
      ethnicity: '',
      birthDate: '',
      phone: '',
      backupPhone: '',
      township: '',
      community: '',
      address: '',
      location: null,
      residenceType: '',
      arrivalDate: '',
      occupation: '',
      workplace: ''
    }
  }
  
  // 初始化
  onMounted(() => {
    // 从路由参数获取社区信息
    const community = route.query.community
    if (community) {
      communityName.value = decodeURIComponent(community)
    }
    
    // 模拟加载
    setTimeout(() => {
      isLoading.value = false
    }, 500)
  })
  </script>
  
  <style scoped>
  .mobile-collection-page {
    min-height: 100vh;
    background: #f5f7fa;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
    -webkit-tap-highlight-color: transparent;
  }
  
  /* 顶部导航 */
  .mobile-header {
    background: linear-gradient(135deg, #2c6b9e 0%, #1e4d7a 100%);
    color: white;
    padding: 20px;
    text-align: center;
    position: sticky;
    top: 0;
    z-index: 100;
  }
  
  .header-icon {
    width: 60px;
    height: 60px;
    background: rgba(255,255,255,0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 12px;
    font-size: 28px;
  }
  
  .header-title {
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 6px;
  }
  
  .header-subtitle {
    font-size: 13px;
    opacity: 0.9;
  }
  
  /* 步骤指示器 */
  .steps-bar {
    display: flex;
    padding: 16px 20px;
    background: white;
    margin-bottom: 12px;
  }
  
  .step-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
  }
  
  .step-item:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 12px;
    right: -50%;
    width: 100%;
    height: 2px;
    background: #e4e7ed;
    z-index: 0;
  }
  
  .step-item.active:not(:last-child)::after {
    background: #2c6b9e;
  }
  
  .step-num {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #e4e7ed;
    color: #8a9bb0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 6px;
    position: relative;
    z-index: 1;
    transition: all 0.3s;
  }
  
  .step-item.active .step-num {
    background: #2c6b9e;
    color: white;
  }
  
  .step-item.completed .step-num {
    background: #38a169;
    color: white;
  }
  
  .step-label {
    font-size: 12px;
    color: #8a9bb0;
  }
  
  .step-item.active .step-label {
    color: #2c6b9e;
    font-weight: 500;
  }
  
  /* 主内容区 */
  .mobile-content {
    padding: 0 16px 100px;
  }
  
  /* 身份证识别卡片 */
  .idcard-section {
    background: white;
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 12px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  }
  
  .section-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
    font-weight: 600;
    color: #1f2d3d;
    margin-bottom: 16px;
  }
  
  .section-icon {
    width: 28px;
    height: 28px;
    background: #eef2ff;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
  }
  
  .idcard-upload {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 16px;
  }
  
  .upload-box {
    aspect-ratio: 1.6;
    border: 2px dashed #d0d7de;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #f8fafc;
    position: relative;
    overflow: hidden;
    transition: all 0.2s;
  }
  
  .upload-box:active {
    transform: scale(0.98);
    border-color: #2c6b9e;
  }
  
  .upload-box.has-image {
    border-style: solid;
    border-color: #38a169;
  }
  
  .upload-icon {
    font-size: 32px;
    margin-bottom: 8px;
    opacity: 0.6;
  }
  
  .upload-text {
    font-size: 13px;
    color: #5a6874;
    text-align: center;
    padding: 0 12px;
  }
  
  .upload-hint {
    font-size: 11px;
    color: #8a9bb0;
    margin-top: 4px;
  }
  
  .upload-input {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
  
  .upload-preview {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .upload-remove {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 24px;
    height: 24px;
    background: rgba(0,0,0,0.5);
    color: white;
    border: none;
    border-radius: 50%;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
  }
  
  .ocr-btn {
    width: 100%;
    padding: 14px;
    background: linear-gradient(135deg, #2c6b9e 0%, #1e4d7a 100%);
    color: white;
    border: none;
    border-radius: 10px;
    font-size: 15px;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: all 0.2s;
  }
  
  .ocr-btn:active {
    transform: scale(0.98);
    opacity: 0.9;
  }
  
  .ocr-btn:disabled {
    background: #c0c4cc;
    cursor: not-allowed;
  }
  
  .ocr-loading {
    display: inline-block;
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  .manual-entry {
    text-align: center;
    padding: 20px;
  }
  
  .manual-entry a {
    color: #2c6b9e;
    font-size: 14px;
    text-decoration: none;
  }
  
  /* 表单区域 */
  .form-section {
    background: white;
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 12px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  }
  
  .form-group {
    margin-bottom: 16px;
  }
  
  .form-group:last-child {
    margin-bottom: 0;
  }
  
  .form-label {
    display: block;
    font-size: 14px;
    color: #1f2d3d;
    margin-bottom: 8px;
    font-weight: 500;
  }
  
  .form-label .required {
    color: #e53e3e;
    margin-left: 2px;
  }
  
  .form-input {
    width: 100%;
    padding: 12px 16px;
    border: 1px solid #e4e7ed;
    border-radius: 10px;
    font-size: 15px;
    background: #f8fafc;
    transition: all 0.2s;
    -webkit-appearance: none;
  }
  
  .form-input:focus {
    outline: none;
    border-color: #2c6b9e;
    background: white;
  }
  
  .form-input::placeholder {
    color: #c0c4cc;
  }
  
  .form-select {
    width: 100%;
    padding: 12px 16px;
    border: 1px solid #e4e7ed;
    border-radius: 10px;
    font-size: 15px;
    background: #f8fafc;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1.5L6 6.5L11 1.5' stroke='%238a9bb0' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 16px center;
    padding-right: 40px;
  }
  
  .form-textarea {
    width: 100%;
    padding: 12px 16px;
    border: 1px solid #e4e7ed;
    border-radius: 10px;
    font-size: 15px;
    background: #f8fafc;
    min-height: 80px;
    resize: vertical;
    font-family: inherit;
  }
  
  .form-textarea:focus {
    outline: none;
    border-color: #2c6b9e;
    background: white;
  }
  
  /* 地址选择器 */
  .address-picker {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 8px;
  }
  
  /* 地图定位 */
  .location-box {
    background: #f8fafc;
    border-radius: 10px;
    padding: 12px;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .location-icon {
    width: 40px;
    height: 40px;
    background: #eef2ff;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    flex-shrink: 0;
  }
  
  .location-info {
    flex: 1;
    min-width: 0;
  }
  
  .location-text {
    font-size: 14px;
    color: #1f2d3d;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .location-coords {
    font-size: 12px;
    color: #8a9bb0;
    margin-top: 2px;
  }
  
  .location-btn {
    padding: 6px 12px;
    background: #2c6b9e;
    color: white;
    border: none;
    border-radius: 6px;
    font-size: 12px;
    flex-shrink: 0;
  }
  
  /* 底部提交栏 */
  .submit-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: white;
    padding: 12px 16px;
    padding-bottom: calc(12px + env(safe-area-inset-bottom));
    box-shadow: 0 -2px 10px rgba(0,0,0,0.05);
    display: flex;
    gap: 12px;
    z-index: 100;
  }
  
  .submit-btn {
    flex: 1;
    padding: 14px;
    background: linear-gradient(135deg, #38a169 0%, #2f855a 100%);
    color: white;
    border: none;
    border-radius: 10px;
    font-size: 16px;
    font-weight: 600;
    transition: all 0.2s;
  }
  
  .submit-btn:active {
    transform: scale(0.98);
    opacity: 0.9;
  }
  
  .submit-btn:disabled {
    background: #c0c4cc;
  }
  
  .draft-btn {
    padding: 14px 20px;
    background: #f8fafc;
    color: #5a6874;
    border: 1px solid #e4e7ed;
    border-radius: 10px;
    font-size: 15px;
  }
  
  /* 提示信息 */
  .tips-box {
    background: #fffbeb;
    border-left: 3px solid #ed8936;
    padding: 12px 16px;
    margin-bottom: 12px;
    border-radius: 0 8px 8px 0;
  }
  
  .tips-title {
    font-size: 13px;
    color: #ed8936;
    font-weight: 600;
    margin-bottom: 4px;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  
  .tips-content {
    font-size: 12px;
    color: #8a9bb0;
    line-height: 1.6;
  }
  
  /* 成功页面 */
  .success-page {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px;
    text-align: center;
    background: white;
  }
  
  .success-icon {
    width: 100px;
    height: 100px;
    background: linear-gradient(135deg, #38a169 0%, #2f855a 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 50px;
    color: white;
    margin-bottom: 24px;
    animation: scaleIn 0.5s ease;
  }
  
  @keyframes scaleIn {
    0% { transform: scale(0); opacity: 0; }
    50% { transform: scale(1.1); }
    100% { transform: scale(1); opacity: 1; }
  }
  
  .success-title {
    font-size: 22px;
    font-weight: 600;
    color: #1f2d3d;
    margin-bottom: 12px;
  }
  
  .success-desc {
    font-size: 14px;
    color: #8a9bb0;
    line-height: 1.6;
    margin-bottom: 32px;
  }
  
  .success-info {
    background: #f8fafc;
    border-radius: 12px;
    padding: 20px;
    width: 100%;
    margin-bottom: 32px;
  }
  
  .info-row {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid #e4e7ed;
    font-size: 14px;
  }
  
  .info-row:last-child {
    border-bottom: none;
  }
  
  .info-label {
    color: #8a9bb0;
  }
  
  .info-value {
    color: #1f2d3d;
    font-weight: 500;
  }
  
  .back-btn {
    width: 100%;
    padding: 14px;
    background: #2c6b9e;
    color: white;
    border: none;
    border-radius: 10px;
    font-size: 16px;
  }
  
  /* 加载遮罩 */
  .loading-mask {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255,255,255,0.9);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }
  
  .loading-spinner {
    width: 48px;
    height: 48px;
    border: 3px solid #e4e7ed;
    border-top-color: #2c6b9e;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 16px;
  }
  
  .loading-text {
    font-size: 14px;
    color: #5a6874;
  }
  
  /* 动画 */
  .slide-up-enter-active {
    animation: slideUp 0.3s ease;
  }
  
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  </style>