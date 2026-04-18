<template>
  <div class="page-container">
    <NavBar />
    <div class="page-content">
      <div class="page-header">
        <h2>📈 统计分析</h2>
        <p>多维度人口数据统计与分析</p>
      </div>

      <!-- 加载中 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <span>数据加载中...</span>
      </div>

      <template v-else>
        <!-- KPI 指标卡片 -->
        <div class="stats-grid">
          <div class="stat-card" v-for="stat in kpis" :key="stat.title">
            <div class="stat-icon">{{ stat.icon }}</div>
            <div class="stat-label">{{ stat.title }}</div>
            <div class="stat-value">{{ formatNumber(stat.value) }}{{ stat.unit === '%' ? '%' : '' }}</div>
            <div class="stat-trend" :class="stat.change >= 0 ? 'up' : 'down'">
              {{ stat.change >= 0 ? '↑' : '↓' }} {{ Math.abs(stat.change) }}{{ stat.unit !== '%' ? '' : '%' }}
            </div>
          </div>
        </div>

        <!-- 趋势图 -->
        <div class="chart-row">
          <div class="chart-card">
            <h3>人口流入流出趋势</h3>
            <div ref="trendChartRef" class="chart-large"></div>
          </div>
        </div>

        <!-- 年龄 + 行业分布 -->
        <div class="chart-row two-cols">
          <div class="chart-card">
            <h3>年龄分布</h3>
            <div ref="ageChartRef" class="chart-medium"></div>
          </div>
          <div class="chart-card">
            <h3>行业分布</h3>
            <div ref="industryChartRef" class="chart-medium"></div>
          </div>
        </div>

        <!-- 乡镇统计表 -->
        <div class="table-card">
          <h3>乡镇街道统计表</h3>
          <table class="data-table">
            <thead>
              <tr>
                <th>排名</th>
                <th>乡镇/街道</th>
                <th>流动人口总数</th>
                <th>占比</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(town, idx) in townshipRank" :key="town.name">
                <td>
                  <span :class="['rank-num', idx < 3 ? 'top3' : '']">{{ idx + 1 }}</span>
                </td>
                <td>{{ town.name }}</td>
                <td>{{ (town.population || 0).toLocaleString() }}</td>
                <td>
                  <div class="progress-wrap">
                    <div class="progress">
                      <div class="progress-fill" :style="{ width: town.percent + '%' }"></div>
                    </div>
                    <span>{{ town.percent }}%</span>
                  </div>
                </td>
              </tr>
              <tr v-if="townshipRank.length === 0">
                <td colspan="4" class="empty-row">暂无乡镇数据</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import {
  getKpis,
  getTownshipRank,
  getTrendData,
  getAgeDistribution,
  getIndustryDistribution
} from '@/api/statistics'

// 响应式数据
const loading = ref(true)
const kpis = ref([])
const townshipRank = ref([])

// 图表ref
const trendChartRef = ref(null)
const ageChartRef = ref(null)
const industryChartRef = ref(null)

// 图表实例
let trendChart = null
let ageChart = null
let industryChart = null

// 饼图颜色配置
const PIE_COLORS = ['#2c6b9e', '#38a169', '#ed8936', '#e53e3e', '#805ad5', '#0bc5ea', '#ecc94b', '#dd6b20']

// 格式化数字
const formatNumber = (num) => {
  if (num >= 10000) return (num / 10000).toFixed(1) + '万'
  if (typeof num === 'number') return num.toLocaleString()
  return num
}

// 渲染趋势图（折线图）
const renderTrendChart = (data) => {
  if (!trendChartRef.value) {
    console.warn('trendChartRef 不存在')
    return
  }

  // 销毁旧实例
  if (trendChart) {
    trendChart.dispose()
    trendChart = null
  }

  // 处理数据
  let months = []
  let inflow = []
  let outflow = []

  if (data && data.length > 0) {
    months = data.map(d => d.month || '')
    inflow = data.map(d => d.inflow || 0)
    outflow = data.map(d => d.outflow || 0)
  } else {
    // 无数据时显示提示
    renderEmptyChart(trendChartRef.value, '暂无趋势数据')
    return
  }

  // 检查是否有有效数据
  if (months.length === 0 || inflow.every(v => v === 0 && outflow.every(w => w === 0))) {
    renderEmptyChart(trendChartRef.value, '暂无趋势数据')
    return
  }

  // 创建新图表
  trendChart = echarts.init(trendChartRef.value)
  trendChart.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      bottom: 0,
      data: ['流入', '流出']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: months,
      axisLabel: {
        rotate: months.length > 6 ? 30 : 0,
        interval: 0
      }
    },
    yAxis: {
      type: 'value',
      name: '人数（人）'
    },
    series: [
      {
        name: '流入',
        type: 'line',
        data: inflow,
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: { color: '#38a169', width: 3 },
        areaStyle: {
          opacity: 0.1,
          color: '#38a169'
        },
        itemStyle: { color: '#38a169' }
      },
      {
        name: '流出',
        type: 'line',
        data: outflow,
        smooth: true,
        symbol: 'diamond',
        symbolSize: 8,
        lineStyle: { color: '#e53e3e', width: 3 },
        areaStyle: {
          opacity: 0.1,
          color: '#e53e3e'
        },
        itemStyle: { color: '#e53e3e' }
      }
    ]
  })
}

// 渲染年龄分布图（饼图）
const renderAgeChart = (data) => {
  if (!ageChartRef.value) {
    console.warn('ageChartRef 不存在')
    return
  }

  // 销毁旧实例
  if (ageChart) {
    ageChart.dispose()
    ageChart = null
  }

  // 处理数据
  let chartData = []
  if (data && data.length > 0) {
    chartData = data.map((item, index) => ({
      name: item.name || '未知',
      value: item.value || 0,
      percent: item.percent || 0,
      itemStyle: { color: PIE_COLORS[index % PIE_COLORS.length] }
    })).filter(item => item.value > 0)
  }

  if (chartData.length === 0) {
    renderEmptyChart(ageChartRef.value, '暂无年龄数据')
    return
  }

  // 创建新图表
  ageChart = echarts.init(ageChartRef.value)
  ageChart.setOption({
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}人 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      type: 'scroll',
      pageIconColor: '#2c6b9e'
    },
    series: [
      {
        type: 'pie',
        radius: '55%',
        center: ['50%', '50%'],
        data: chartData,
        label: {
          show: true,
          formatter: '{b}',
          position: 'outside'
        },
        emphasis: {
          scale: true,
          label: {
            show: true,
            formatter: '{b}: {d}%'
          }
        }
      }
    ]
  })
}

// 渲染行业分布图（饼图）
const renderIndustryChart = (data) => {
  if (!industryChartRef.value) {
    console.warn('industryChartRef 不存在')
    return
  }

  // 销毁旧实例
  if (industryChart) {
    industryChart.dispose()
    industryChart = null
  }

  // 处理数据
  let chartData = []
  if (data && data.length > 0) {
    chartData = data.map((item, index) => ({
      name: item.name || '未知',
      value: item.value || 0,
      percent: item.percent || 0,
      itemStyle: { color: PIE_COLORS[index % PIE_COLORS.length] }
    })).filter(item => item.value > 0)
  }

  if (chartData.length === 0) {
    renderEmptyChart(industryChartRef.value, '暂无行业数据')
    return
  }

  // 创建新图表
  industryChart = echarts.init(industryChartRef.value)
  industryChart.setOption({
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}人 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      type: 'scroll',
      pageIconColor: '#2c6b9e'
    },
    series: [
      {
        type: 'pie',
        radius: '55%',
        center: ['50%', '50%'],
        data: chartData,
        label: {
          show: true,
          formatter: '{b}',
          position: 'outside'
        },
        emphasis: {
          scale: true,
          label: {
            show: true,
            formatter: '{b}: {d}%'
          }
        }
      }
    ]
  })
}

// 渲染空图表（无数据提示）
const renderEmptyChart = (element, message) => {
  if (!element) return

  try {
    const chart = echarts.init(element)
    chart.setOption({
      title: {
        text: message,
        left: 'center',
        top: 'center',
        textStyle: {
          color: '#999',
          fontSize: 14,
          fontWeight: 'normal'
        }
      },
      xAxis: { show: false },
      yAxis: { show: false },
      series: []
    })
    return chart
  } catch (error) {
    console.error('渲染空图表失败:', error)
  }
}

// 加载所有数据
const loadAllData = async () => {
  loading.value = true

  try {
    // 并发请求所有数据
    const [kpisRes, rankRes, trendRes, ageRes, industryRes] = await Promise.allSettled([
      getKpis(),
      getTownshipRank(),
      getTrendData(),
      getAgeDistribution(),
      getIndustryDistribution()
    ])

    // 1. 处理KPI数据
    if (kpisRes.status === 'fulfilled' && kpisRes.value?.code === 200) {
      kpis.value = kpisRes.value.data || []
    } else {
      // 默认KPI数据
      kpis.value = [
        { icon: '👥', title: '流动人口总数', value: 0, unit: '', change: 0 },
        { icon: '➕', title: '本月新增', value: 0, unit: '', change: 0 },
        { icon: '➖', title: '本月注销', value: 0, unit: '', change: 0 },
        { icon: '📊', title: '登记覆盖率', value: 0, unit: '%', change: 0 }
      ]
    }

    // 2. 处理乡镇排行数据
    if (rankRes.status === 'fulfilled' && rankRes.value?.code === 200) {
      const raw = rankRes.value.data || []
      const totalPop = raw.reduce((sum, t) => sum + (t.population || 0), 0)
      townshipRank.value = raw.map(t => ({
        name: t.name,
        population: t.population || 0,
        percent: totalPop > 0 ? Math.round(((t.population || 0) / totalPop) * 100) : 0
      }))
    } else {
      townshipRank.value = []
    }

    // 等待DOM更新完成
    await nextTick()

    // 延迟渲染图表，确保DOM完全渲染
    setTimeout(() => {
      // 3. 渲染趋势图
      if (trendRes.status === 'fulfilled' && trendRes.value?.code === 200) {
        renderTrendChart(trendRes.value.data)
      } else {
        renderEmptyChart(trendChartRef.value, '暂无趋势数据')
      }

      // 4. 渲染年龄分布图
      if (ageRes.status === 'fulfilled' && ageRes.value?.code === 200) {
        renderAgeChart(ageRes.value.data)
      } else {
        renderEmptyChart(ageChartRef.value, '暂无年龄数据')
      }

      // 5. 渲染行业分布图
      if (industryRes.status === 'fulfilled' && industryRes.value?.code === 200) {
        renderIndustryChart(industryRes.value.data)
      } else {
        renderEmptyChart(industryChartRef.value, '暂无行业数据')
      }
    }, 200)
  } catch (error) {
    console.error('加载数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 窗口大小改变时重新调整图表
const handleResize = () => {
  if (trendChart) trendChart.resize()
  if (ageChart) ageChart.resize()
  if (industryChart) industryChart.resize()
}

// 生命周期
onMounted(() => {
  loadAllData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  // 销毁图表实例
  if (trendChart) {
    trendChart.dispose()
    trendChart = null
  }
  if (ageChart) {
    ageChart.dispose()
    ageChart = null
  }
  if (industryChart) {
    industryChart.dispose()
    industryChart = null
  }
})
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background: #f0f2f5;
}

.page-content {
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

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 80px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
}

.loading-spinner {
  width: 28px;
  height: 28px;
  border: 3px solid #e4e7ed;
  border-top-color: #2c6b9e;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e4e7ed;
  transition: all 0.3s ease;
}

.stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.stat-icon {
  font-size: 28px;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 13px;
  color: #8a9bb0;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 8px;
}

.stat-trend {
  font-size: 12px;
}

.stat-trend.up {
  color: #38a169;
}

.stat-trend.down {
  color: #e53e3e;
}

.chart-row {
  margin-bottom: 24px;
}

.chart-row.two-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.chart-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e4e7ed;
}

.chart-card h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eef2f6;
}

.chart-large {
  height: 320px;
  width: 100%;
}

.chart-medium {
  height: 280px;
  width: 100%;
}

.table-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e4e7ed;
  overflow-x: auto;
}

.table-card h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eef2f6;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eef2f6;
}

.data-table th {
  font-weight: 600;
  color: #5a6874;
  font-size: 13px;
}

.data-table td {
  color: #2c3e50;
  font-size: 13px;
}

.rank-num {
  display: inline-block;
  width: 24px;
  height: 24px;
  background: #f0f2f5;
  border-radius: 50%;
  text-align: center;
  line-height: 24px;
  font-size: 12px;
  font-weight: 600;
}

.rank-num.top3 {
  background: #2c6b9e;
  color: white;
}

.progress-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress {
  flex: 1;
  height: 8px;
  background: #eef2f6;
  border-radius: 4px;
  overflow: hidden;
  max-width: 140px;
}

.progress-fill {
  height: 100%;
  background: #2c6b9e;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-wrap span {
  font-size: 12px;
  color: #5a6874;
  white-space: nowrap;
  min-width: 40px;
}

.empty-row {
  text-align: center;
  padding: 40px;
  color: #8a9bb0;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .chart-row.two-cols {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .page-content {
    padding: 16px;
  }
}
</style>