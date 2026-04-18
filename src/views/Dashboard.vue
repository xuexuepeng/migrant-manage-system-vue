<template>
  <div class="dashboard">
    <NavBar />
    <div class="dashboard-main">
      <!-- 左侧面板 -->
      <div class="left-sidebar" v-show="!isMapFullscreen">
        <!-- KPI指标卡片区 -->
        <div class="card kpi-card">
          <div class="card-header">
            <span class="card-title">核心指标</span>
          </div>
          <div class="kpi-grid">
            <div class="kpi-item" v-for="kpi in kpisData" :key="kpi.title">
              <div class="kpi-icon">{{ kpi.icon }}</div>
              <div class="kpi-info">
                <div class="kpi-title">{{ kpi.title }}</div>
                <div class="kpi-value">{{ formatNumber(kpi.value) }}</div>
                <div class="kpi-change" :class="(kpi.change || 0) >= 0 ? 'up' : 'down'">
                  {{ (kpi.change || 0) >= 0 ? '↑' : '↓' }} {{ Math.abs(kpi.change || 0) }}{{ kpi.unit === '%' ? 'pp' : kpi.unit || '人' }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 乡镇人口排行 -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">乡镇人口排行</span>
          </div>
          <div class="rank-list">
            <div class="rank-item" v-for="town in townshipRankData" :key="town.name">
              <span class="rank-num">{{ town.rank }}</span>
              <span class="rank-name">{{ town.name }}</span>
              <div class="rank-bar">
                <div class="rank-bar-fill" :style="{ width: (town.percent || 0) + '%' }"></div>
              </div>
              <span class="rank-value">{{ (town.population || 0).toLocaleString() }}</span>
            </div>
          </div>
        </div>

        <!-- 人口结构画像 -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">人口结构画像</span>
          </div>
          <div class="chart-box">
            <div ref="ageChartRef" class="pie-chart"></div>
            <div class="chart-legend-list">
              <div class="legend-item" v-for="item in ageDistribution" :key="item.name">
                <span class="legend-color" :style="{ background: item.color }"></span>
                <span class="legend-name">{{ item.name }}</span>
                <span class="legend-percent">{{ item.value }}%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 从业行业分布 -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">从业行业分布</span>
          </div>
          <div class="chart-box">
            <div ref="industryChartRef" class="pie-chart"></div>
            <div class="chart-legend-list">
              <div class="legend-item" v-for="item in industryDistribution" :key="item.name">
                <span class="legend-color" :style="{ background: item.color }"></span>
                <span class="legend-name">{{ item.name }}</span>
                <span class="legend-percent">{{ item.value }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间地图区域 -->
      <div class="map-area" :class="{ 'fullscreen-mode': isMapFullscreen }">
        <div class="map-header">
          <div class="map-title">
            <span>🏠</span>
            <span>蓝田县空置房屋分布</span>
            <span class="map-stats">点击标记查看详情 | 共 {{ vacantHousesData.length }} 处空置房屋</span>
          </div>
          <div class="map-tools">
            <button class="tool-btn fullscreen-btn" @click="toggleMapFullscreen">
              <span v-if="!isMapFullscreen">⛶ 全屏查看</span>
              <span v-else>⛶ 退出全屏</span>
            </button>
          </div>
        </div>
        <div ref="mapContainer" class="map-container"></div>
      </div>

      <!-- 右侧面板 -->
      <div class="right-sidebar" v-show="!isMapFullscreen">
        <!-- 实时预警 - 空置房屋预警 -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">空置房屋预警</span>
            <span class="badge-danger">{{ vacantWarnings.length }}</span>
          </div>
          <div class="warning-list">
            <div class="warning-item" v-for="warning in vacantWarnings.slice(0, 4)" :key="warning.title">
              <div class="warning-icon">🏚️</div>
              <div class="warning-content">
                <div class="warning-title">{{ warning.title }}</div>
                <div class="warning-desc">{{ warning.description }}</div>
                <div class="warning-time">{{ warning.time }}</div>
              </div>
            </div>
          </div>
          <div class="card-footer" @click="goToWarning">查看全部预警 →</div>
        </div>

        <!-- 流入流出趋势 -->
        <div class="card trend-card">
          <div class="card-header">
            <span class="card-title">人口流入流出趋势</span>
          </div>
          <div ref="trendChartRef" class="trend-chart-box"></div>
        </div>

        <!-- 空置房屋统计卡片 -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">空置房屋统计</span>
          </div>
          <div class="today-stats">
            <div class="stat-block">
              <div class="stat-number">{{ vacantHousesData.length }}</div>
              <div class="stat-label">总空置数</div>
            </div>
            <div class="stat-block">
              <div class="stat-number positive">{{ longTermVacantCount }}</div>
              <div class="stat-label">长期空置</div>
            </div>
            <div class="stat-block">
              <div class="stat-number">{{ midTermVacantCount }}</div>
              <div class="stat-label">中期空置</div>
            </div>
          </div>
          <div class="activity-list">
            <div class="activity-item" v-for="activity in recentVacantActivities" :key="activity.id">
              <span class="activity-time">{{ activity.time }}</span>
              <span class="activity-text">{{ activity.desc }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, onActivated, computed } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import { getKpis, getTownshipRank, getAgeDistribution, getIndustryDistribution, getTrendData } from '@/api/statistics'
import { getVacantHouseList } from '@/api/warning'

const router = useRouter()

// ==================== 空置房屋（真实API）====================
const vacantHousesData = ref([])

const loadVacantHouses = async () => {
  try {
    const res = await getVacantHouseList({ pageSize: 100 })
    if (res.code === 200) {
      const list = Array.isArray(res.data) ? res.data : (res.data?.list || [])
      // 字段映射：后端 snake_case → 前端 camelCase
      vacantHousesData.value = list.map(h => ({
        id: h.id,
        ownerName: h.ownerName || h.owner_name || '',
        lng: parseFloat(h.longitude) || 109.32,
        lat: parseFloat(h.latitude) || 34.15,
        locationDesc: h.address || '',
        vacantDuration: h.vacantMonths || h.vacant_months || 0,
        vacantLevel: h.vacantLevel || h.vacant_level || 'short',
        vacantSince: h.vacantSince || h.vacant_since || '',
        houseType: h.houseType || h.house_type || '',
        area: h.area || 0,
        contactPhone: h.ownerPhone || h.owner_phone || '--',
        description: h.address || '',
        township: h.township || ''
      }))
    }
  } catch (e) {
    console.error('加载空置房屋失败', e)
  }
}

// 基于空置房屋生成预警信息
const vacantWarnings = computed(() => {
  return vacantHousesData.value
    .filter(house => house.vacantLevel === 'long' || house.vacantDuration > 12)
    .map(house => ({
      title: `${house.township || house.locationDesc.split('镇')[0]?.slice(-3) || '未知区域'}空置预警`,
      description: `户主${house.ownerName}，房屋已空置${Math.floor(house.vacantDuration)}个月，建议重点关注`,
      time: `登记于${house.vacantSince || '未知日期'}`
    }))
})

// 长期空置数量（>12个月）
const longTermVacantCount = computed(() => {
  return vacantHousesData.value.filter(h => h.vacantDuration > 12).length
})

// 中期空置数量（6-12个月）
const midTermVacantCount = computed(() => {
  return vacantHousesData.value.filter(h => h.vacantDuration >= 6 && h.vacantDuration <= 12).length
})

// 近期空置动态（最近3条）
const recentVacantActivities = computed(() => {
  return [...vacantHousesData.value]
    .sort((a, b) => new Date(b.vacantSince || 0) - new Date(a.vacantSince || 0))
    .slice(0, 3)
    .map(house => ({
      id: house.id,
      time: house.vacantSince ? house.vacantSince.slice(5) : '--',
      desc: `${house.locationDesc} - ${house.ownerName}户房屋登记空置，面积${house.area}㎡`
    }))
})

// ==================== KPI 和图表（真实API）====================
const kpisData = ref([])
const townshipRankData = ref([])
const ageDistribution = ref([])
const industryDistribution = ref([])
const trendData = ref({ months: [], inflow: [], outflow: [] })

const PIE_COLORS = ['#2c6b9e', '#38a169', '#ed8936', '#e53e3e', '#805ad5', '#0bc5ea', '#ecc94b', '#dd6b20']

const loadDashboardData = async () => {
  try {
    const [kpisRes, rankRes, ageRes, industryRes, trendRes] = await Promise.all([
      getKpis(),
      getTownshipRank(),
      getAgeDistribution(),
      getIndustryDistribution(),
      getTrendData()
    ])

    if (kpisRes.code === 200) kpisData.value = kpisRes.data || []

    if (rankRes.code === 200) {
      const raw = rankRes.data || []
      const maxPop = raw.length > 0 ? Math.max(...raw.map(t => t.population || 0)) : 1
      townshipRankData.value = raw.map((t, i) => ({
        rank: i + 1,
        name: t.name,
        population: t.population || 0,
        percent: maxPop > 0 ? Math.round((t.population / maxPop) * 100) : 0
      }))
    }

    if (ageRes.code === 200) {
      ageDistribution.value = (ageRes.data || []).map((d, i) => ({
        name: d.name || d.ageGroup || d.age_group || `年龄段${i + 1}`,
        value: d.value || d.count || 0,
        color: PIE_COLORS[i % PIE_COLORS.length]
      }))
    }

    if (industryRes.code === 200) {
      industryDistribution.value = (industryRes.data || []).map((d, i) => ({
        name: d.name || d.industry || `行业${i + 1}`,
        value: d.value || d.count || 0,
        color: PIE_COLORS[i % PIE_COLORS.length]
      }))
    }

    if (trendRes.code === 200) {
      const raw = trendRes.data || []
      trendData.value = {
        months: raw.map(d => d.month || d.yearMonth || ''),
        inflow: raw.map(d => d.inflow || d.in_count || 0),
        outflow: raw.map(d => d.outflow || d.out_count || 0)
      }
    }
  } catch (e) {
    console.error('加载Dashboard数据失败', e)
  }
}

// ==================== 地图全屏状态 ====================
const isMapFullscreen = ref(false)

const toggleMapFullscreen = () => {
  isMapFullscreen.value = !isMapFullscreen.value
  setTimeout(() => {
    if (map) {
      map.resize()
    }
  }, 50)
}

const handleKeydown = (e) => {
  if (e.key === 'Escape' && isMapFullscreen.value) {
    isMapFullscreen.value = false
    setTimeout(() => {
      if (map) {
        map.resize()
      }
    }, 50)
  }
}

const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toLocaleString()
}

// ==================== 地图相关 - 空置房屋标记 ====================
const mapContainer = ref(null)
let map = null
let overlays = []
let infoWindow = null

// 根据空置时长获取标记颜色和样式
const getVacantMarkerStyle = (vacantDuration, vacantLevel) => {
  let color = '#38a169' // 短期绿色
  let size = 12
  if (vacantLevel === 'long' || vacantDuration > 12) {
    color = '#e53e3e' // 长期红色
    size = 16
  } else if (vacantLevel === 'mid' || (vacantDuration >= 6 && vacantDuration <= 12)) {
    color = '#ed8936' // 中期橙色
    size = 14
  }
  return { color, size }
}

// 创建自定义空置房屋标记
const createVacantHouseMarker = (house) => {
  if (!window.AMap) return null
  const { color, size } = getVacantMarkerStyle(house.vacantDuration, house.vacantLevel)
  
  // 创建自定义HTML标记内容 - 房屋图标
  const markerContent = document.createElement('div')
  markerContent.style.cssText = `
    width: ${size}px;
    height: ${size}px;
    background: ${color};
    border-radius: 50%;
    border: 2px solid white;
    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: ${size - 4}px;
    transition: transform 0.2s;
  `
  markerContent.innerHTML = '🏠'
  markerContent.style.fontSize = `${size - 2}px`
  
  const marker = new window.AMap.Marker({
    position: [house.lng, house.lat],
    content: markerContent,
    offset: new window.AMap.Pixel(-size/2, -size/2),
    title: `${house.ownerName}的房屋`
  })
  
  // 点击显示详细信息
  marker.on('click', () => {
    const durationText = house.vacantDuration >= 12 
      ? `${Math.floor(house.vacantDuration/12)}年${house.vacantDuration%12}个月` 
      : `${house.vacantDuration}个月`
    
    const levelText = house.vacantLevel === 'long' ? '长期空置' : (house.vacantLevel === 'mid' ? '中期空置' : '短期空置')
    const levelColor = house.vacantLevel === 'long' ? '#e53e3e' : (house.vacantLevel === 'mid' ? '#ed8936' : '#38a169')
    
    const infoContent = `
      <div style="padding: 12px 16px; min-width: 220px; max-width: 280px;">
        <div style="font-weight: 700; font-size: 15px; margin-bottom: 8px; border-bottom: 1px solid #eef2f6; padding-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          <span>🏠</span> ${house.locationDesc}
        </div>
        <div style="font-size: 13px; margin-bottom: 6px;"><span style="color: #666;">户主：</span><strong>${house.ownerName}</strong></div>
        <div style="font-size: 13px; margin-bottom: 6px;"><span style="color: #666;">房屋类型：</span>${house.houseType}</div>
        <div style="font-size: 13px; margin-bottom: 6px;"><span style="color: #666;">建筑面积：</span>${house.area}㎡</div>
        <div style="font-size: 13px; margin-bottom: 6px;"><span style="color: #666;">空置起始：</span>${house.vacantSince}</div>
        <div style="font-size: 13px; margin-bottom: 8px;"><span style="color: #666;">空置时长：</span><span style="color: ${levelColor}; font-weight: 600;">${durationText} (${levelText})</span></div>
        <div style="font-size: 13px; margin-bottom: 8px;"><span style="color: #666;">房屋描述：</span>${house.description}</div>
      </div>
    `
    
    if (infoWindow) {
      infoWindow.close()
    }
    infoWindow = new window.AMap.InfoWindow({
      content: infoContent,
      offset: new window.AMap.Pixel(0, -size-8),
      closeWhenClickMap: true
    })
    infoWindow.open(map, [house.lng, house.lat])
  })
  
  return marker
}

// 添加所有空置房屋标记
const addVacantHouseMarkers = () => {
  if (!map || !window.AMap) return
  
  const markers = vacantHousesData.value.map(house => createVacantHouseMarker(house)).filter(m => m)
  markers.forEach(marker => {
    marker.setMap(map)
    overlays.push(marker)
  })
}

// 添加聚合热力效果（可选，显示空置密度）
const addVacantHeatMap = () => {
  if (!map || !window.AMap || !window.AMap.Heatmap) return
  
  const heatData = vacantHousesData.value.map(house => ({
    lng: house.lng,
    lat: house.lat,
    count: house.vacantLevel === 'long' ? 100 : (house.vacantLevel === 'mid' ? 60 : 30)
  }))
  
  const heatmap = new window.AMap.Heatmap(map, {
    radius: 40,
    opacity: [0, 0.7],
    gradient: { 
      0.3: '#38a169', 
      0.5: '#ed8936', 
      0.7: '#e53e3e'
    }
  })
  heatmap.setDataSet({ data: heatData, max: 100 })
  overlays.push(heatmap)
}

const clearLayers = () => {
  overlays.forEach(overlay => {
    if (map && overlay) {
      if (typeof overlay.setMap === 'function') {
        overlay.setMap(null)
      } else if (typeof map.remove === 'function') {
        map.remove(overlay)
      }
    }
  })
  overlays = []
}

// 切换图层（标记/热力）
const currentLayer = ref('marker')
const switchLayer = (layer) => {
  currentLayer.value = layer
  clearLayers()
  if (layer === 'marker') {
    addVacantHouseMarkers()
  } else if (layer === 'heat') {
    addVacantHeatMap()
  }
}

// 重置视图到蓝田县范围
const resetView = () => {
  if (map) {
    map.setZoomAndCenter(11, [109.32, 34.15])
  }
}

// 初始化地图
const initMap = () => {
  if (!mapContainer.value) return

  // 安全检查：如果 map 虽然非 null 但已被 destroy（resize 方法不存在），视为无效
  if (map && typeof map.resize === 'function') {
    // 地图实例有效，重新渲染标记并调整尺寸即可（切换回来时）
    clearLayers()
    addVacantHouseMarkers()
    setTimeout(() => {
      if (map && typeof map.resize === 'function') map.resize()
    }, 50)
    return
  }

  // 地图不存在或已销毁，需要重建
  map = null

  // 动态加载高德地图JS API
  if (!window.AMap) {
    const script = document.createElement('script')
    script.src = 'https://webapi.amap.com/maps?v=1.4.15&key=3aa57bce4f86488108af72a2f45f083e&plugin=AMap.ToolBar,AMap.Scale,AMap.Heatmap'
    script.onload = () => {
      createMapInstance()
    }
    script.onerror = () => {
      console.error('高德地图加载失败')
    }
    document.head.appendChild(script)
  } else {
    createMapInstance()
  }
}

const createMapInstance = () => {
  if (!mapContainer.value || !window.AMap) return
  
  map = new window.AMap.Map(mapContainer.value, {
    resizeEnable: true,
    zoom: 11,
    center: [109.32, 34.15], // 蓝田县中心坐标
    dragEnable: true,
    scrollWheel: true,
    doubleClickZoom: true,
    keyboardEnable: true,
    zoomEnable: true,
    rotateEnable: true
  })
  
  map.plugin(['AMap.ToolBar', 'AMap.Scale'], () => {
    const toolbar = new window.AMap.ToolBar({
      position: 'RB',
      offset: new window.AMap.Pixel(10, 50)
    })
    map.addControl(toolbar)
    
    const scale = new window.AMap.Scale({
      position: 'LB'
    })
    map.addControl(scale)
  })
  
  // 添加空置房屋标记
  addVacantHouseMarkers()
}

const goToWarning = () => router.push('/warning')

// ==================== 图表渲染 ====================
const ageChartRef = ref(null)
const industryChartRef = ref(null)
const trendChartRef = ref(null)

let ageChart = null, industryChart = null, trendChart = null

const renderCharts = () => {
  if (ageChartRef.value && ageDistribution.value.length > 0) {
    if (ageChart) ageChart.dispose()
    ageChart = echarts.init(ageChartRef.value)
    ageChart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {d}%' },
      series: [{
        type: 'pie',
        radius: ['55%', '75%'],
        center: ['50%', '50%'],
        data: ageDistribution.value.map(item => ({ name: item.name, value: item.value, itemStyle: { color: item.color } })),
        label: { show: false },
        labelLine: { show: false }
      }]
    })
  }

  if (industryChartRef.value && industryDistribution.value.length > 0) {
    if (industryChart) industryChart.dispose()
    industryChart = echarts.init(industryChartRef.value)
    industryChart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {d}%' },
      series: [{
        type: 'pie',
        radius: ['55%', '75%'],
        center: ['50%', '50%'],
        data: industryDistribution.value.map(item => ({ name: item.name, value: item.value, itemStyle: { color: item.color } })),
        label: { show: false },
        labelLine: { show: false }
      }]
    })
  }

  if (trendChartRef.value && trendData.value.months.length > 0) {
    if (trendChart) trendChart.dispose()
    trendChart = echarts.init(trendChartRef.value)
    trendChart.setOption({
      grid: { left: '10%', right: '8%', top: 20, bottom: 20, containLabel: true },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: trendData.value.months.slice(0, 6),
        axisLabel: { fontSize: 10 }
      },
      yAxis: { type: 'value', name: '人数', nameTextStyle: { fontSize: 10 } },
      series: [
        { name: '流入', type: 'line', data: trendData.value.inflow.slice(0, 6), smooth: true, lineStyle: { color: '#38a169', width: 2 }, symbol: 'circle', symbolSize: 6 },
        { name: '流出', type: 'line', data: trendData.value.outflow.slice(0, 6), smooth: true, lineStyle: { color: '#e53e3e', width: 2 }, symbol: 'circle', symbolSize: 6 }
      ],
      legend: { bottom: 0, left: 'center', itemWidth: 20, itemHeight: 10 }
    })
  }
}

const handleResize = () => {
  if (ageChart) ageChart.resize()
  if (industryChart) industryChart.resize()
  if (trendChart) trendChart.resize()
  if (map && typeof map.resize === 'function') {
    map.resize()
  }
}

onMounted(async () => {
  await loadDashboardData()
  // 先加载数据，等数据就绪后再初始化地图
  await loadVacantHouses()
  initMap()
  renderCharts()
  window.addEventListener('resize', handleResize)
  window.addEventListener('keydown', handleKeydown)
})

onActivated(() => {
  // 从其他页面切回来时，重新渲染标记 + 调整地图尺寸
  if (map && typeof map.resize === 'function') {
    clearLayers()
    addVacantHouseMarkers()
    setTimeout(() => {
      if (map && typeof map.resize === 'function') map.resize()
    }, 100)
  } else if (!map && mapContainer.value) {
    // 地图被销毁过，重新初始化
    initMap()
  }
  // 重新渲染图表（ECharts 也可能尺寸丢失）
  renderCharts()
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('keydown', handleKeydown)
  if (ageChart) { ageChart.dispose(); ageChart = null }
  if (industryChart) { industryChart.dispose(); industryChart = null }
  if (trendChart) { trendChart.dispose(); trendChart = null }
  // 不销毁地图实例！切换回来时 onActivated 会复用它
  // 只清空覆盖物即可，避免重新创建的开销
  if (map) {
    clearLayers()
    overlays = []
  }
})
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background: #f0f2f5;
}

.dashboard-main {
  display: flex;
  gap: 16px;
  padding: 20px;
  height: calc(100vh - 60px);
  overflow: hidden;
}

/* 左右侧边栏 */
.left-sidebar,
.right-sidebar {
  width: 320px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  height: 100%;
}

/* 卡片样式 */
.card {
  background: #ffffff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  border: 1px solid #e4e7ed;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eef2f6;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #1f2d3d;
}

/* KPI卡片 */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.kpi-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  background: #f8fafc;
  border-radius: 10px;
}

.kpi-icon {
  font-size: 28px;
}

.kpi-info {
  flex: 1;
}

.kpi-title {
  font-size: 12px;
  color: #8a9bb0;
  margin-bottom: 4px;
}

.kpi-value {
  font-size: 20px;
  font-weight: 600;
  color: #1f2d3d;
  line-height: 1.2;
}

.kpi-change {
  font-size: 11px;
  margin-top: 4px;
}

.kpi-change.up {
  color: #38a169;
}

.kpi-change.down {
  color: #e53e3e;
}

/* 排行列表 */
.rank-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.rank-num {
  width: 28px;
  font-size: 11px;
  font-weight: 500;
  color: #8a9bb0;
}

.rank-name {
  width: 70px;
  color: #2c3e50;
  font-weight: 500;
}

.rank-bar {
  flex: 1;
  height: 6px;
  background: #e9ecef;
  border-radius: 3px;
  overflow: hidden;
}

.rank-bar-fill {
  height: 100%;
  background: #2c6b9e;
  border-radius: 3px;
}

.rank-value {
  width: 60px;
  text-align: right;
  color: #7f8c8d;
  font-size: 11px;
}

/* 图表区域 */
.chart-box {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pie-chart {
  width: 130px;
  height: 130px;
}

.chart-legend-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
}

.legend-color {
  width: 10px;
  height: 10px;
  border-radius: 2px;
}

.legend-name {
  flex: 1;
  color: #5a6874;
}

.legend-percent {
  color: #2c3e50;
  font-weight: 500;
}

/* 地图区域 */
.map-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e4e7ed;
}

.map-area.fullscreen-mode {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9999;
  border-radius: 0;
  border: none;
}

.map-header {
  padding: 12px 16px;
  background: #ffffff;
  border-bottom: 1px solid #eef2f6;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.map-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #1f2d3d;
}

.map-stats {
  font-size: 12px;
  color: #8a9bb0;
  font-weight: normal;
  margin-left: 12px;
}

.map-tools {
  display: flex;
  gap: 8px;
}

.tool-btn {
  padding: 4px 12px;
  background: #f8fafc;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  color: #5a6874;
  transition: all 0.2s;
}

.tool-btn:hover {
  background: #eef2f6;
}

.fullscreen-btn {
  background: #2c6b9e;
  border-color: #2c6b9e;
  color: white;
  font-weight: 500;
}

.fullscreen-btn:hover {
  background: #1e4d7a;
  border-color: #1e4d7a;
}

.map-container {
  flex: 1;
  min-height: 0;
  width: 100%;
  height: 100%;
  position: relative;
}

.map-legend-bar {
  padding: 8px 16px;
  background: #ffffff;
  border-top: 1px solid #eef2f6;
  display: flex;
  gap: 24px;
  font-size: 11px;
  flex-wrap: wrap;
}

.legend-group {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #7f8c8d;
}

.legend-label {
  color: #8a9bb0;
}

.legend-dot {
  width: 16px;
  height: 3px;
  border-radius: 2px;
}

.legend-dot-circle {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

/* 右侧面板 */
.warning-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 280px;
  overflow-y: auto;
}

.warning-item {
  display: flex;
  gap: 10px;
  padding: 10px;
  background: #fffaf0;
  border-radius: 8px;
  border-left: 3px solid #ecc94b;
}

.warning-icon {
  font-size: 14px;
}

.warning-content {
  flex: 1;
}

.warning-title {
  font-weight: 600;
  color: #c05621;
  font-size: 12px;
  margin-bottom: 4px;
}

.warning-desc {
  font-size: 11px;
  color: #7f8c8d;
  margin-bottom: 4px;
}

.warning-time {
  font-size: 10px;
  color: #a0aec0;
}

.badge-danger {
  background: #fed7d7;
  color: #e53e3e;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 20px;
}

.card-footer {
  text-align: center;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #eef2f6;
  color: #2c6b9e;
  font-size: 12px;
  cursor: pointer;
}

.card-footer:hover {
  text-decoration: underline;
}

/* 趋势图 */
.trend-card {
  min-height: 280px;
}

.trend-chart-box {
  width: 100%;
  height: 200px;
}

/* 今日动态/空置统计 */
.today-stats {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 10px;
}

.stat-block {
  text-align: center;
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: 600;
  display: block;
  margin-bottom: 4px;
}

.stat-number.positive {
  color: #38a169;
}

.stat-number.negative {
  color: #e53e3e;
}

.stat-label {
  font-size: 11px;
  color: #8a9bb0;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.activity-item {
  display: flex;
  gap: 12px;
  font-size: 12px;
  padding: 6px 0;
  border-bottom: 1px solid #f0f0f0;
}

.activity-time {
  color: #8a9bb0;
  width: 45px;
  flex-shrink: 0;
}

.activity-text {
  color: #4a5568;
}

/* 滚动条 */
.left-sidebar::-webkit-scrollbar,
.right-sidebar::-webkit-scrollbar {
  width: 4px;
}

.left-sidebar::-webkit-scrollbar-track,
.right-sidebar::-webkit-scrollbar-track {
  background: #e9ecef;
  border-radius: 2px;
}

.left-sidebar::-webkit-scrollbar-thumb,
.right-sidebar::-webkit-scrollbar-thumb {
  background: #cbd5e0;
  border-radius: 2px;
}

/* 响应式 */
@media (max-width: 1400px) {
  .left-sidebar,
  .right-sidebar {
    width: 280px;
  }
  .trend-chart-box {
    height: 180px;
  }
}

@media (max-width: 1200px) {
  .dashboard-main {
    flex-direction: column;
    height: auto;
    overflow: auto;
  }
  .left-sidebar,
  .right-sidebar {
    width: 100%;
    flex-direction: row;
    flex-wrap: wrap;
  }
  .card {
    flex: 1;
    min-width: 280px;
  }
  .map-area {
    min-height: 500px;
  }
  .trend-chart-box {
    height: 200px;
  }
}
</style>