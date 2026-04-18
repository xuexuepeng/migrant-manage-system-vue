// // Mock数据





// ==================== 蓝田县乡镇数据 ====================
export const townshipsData = [
  { id: 1, name: '蓝关街道', lng: 109.322, lat: 34.152, population: 28500, density: 'high', type: '街道', male: 15200, female: 13300, households: 8900 },
  { id: 2, name: '三里镇', lng: 109.328, lat: 34.158, population: 18200, density: 'medium', type: '镇', male: 9800, female: 8400, households: 5600 },
  { id: 3, name: '洩湖镇', lng: 109.345, lat: 34.175, population: 15600, density: 'medium', type: '镇', male: 8300, female: 7300, households: 4800 },
  { id: 4, name: '华胥镇', lng: 109.298, lat: 34.192, population: 14200, density: 'medium', type: '镇', male: 7600, female: 6600, households: 4400 },
  { id: 5, name: '前卫镇', lng: 109.265, lat: 34.128, population: 12800, density: 'medium', type: '镇', male: 6900, female: 5900, households: 4000 },
  { id: 6, name: '汤峪镇', lng: 109.215, lat: 34.085, population: 11500, density: 'medium', type: '镇', male: 6200, female: 5300, households: 3600 },
  { id: 7, name: '焦岱镇', lng: 109.248, lat: 34.068, population: 9800, density: 'low', type: '镇', male: 5200, female: 4600, households: 3100 },
  { id: 8, name: '玉山镇', lng: 109.412, lat: 34.188, population: 10500, density: 'medium', type: '镇', male: 5600, female: 4900, households: 3300 },
  { id: 9, name: '普化镇', lng: 109.385, lat: 34.172, population: 11200, density: 'medium', type: '镇', male: 6000, female: 5200, households: 3500 },
  { id: 10, name: '葛牌镇', lng: 109.485, lat: 34.045, population: 6200, density: 'low', type: '镇', male: 3300, female: 2900, households: 2000 },
  { id: 11, name: '辋川镇', lng: 109.418, lat: 34.112, population: 5800, density: 'low', type: '镇', male: 3100, female: 2700, households: 1900 },
  { id: 12, name: '蓝桥镇', lng: 109.455, lat: 34.095, population: 5400, density: 'low', type: '镇', male: 2900, female: 2500, households: 1700 },
  { id: 13, name: '玉川镇', lng: 109.392, lat: 34.135, population: 7200, density: 'low', type: '镇', male: 3800, female: 3400, households: 2300 },
  { id: 14, name: '灞源镇', lng: 109.525, lat: 34.228, population: 6800, density: 'low', type: '镇', male: 3600, female: 3200, households: 2200 },
  { id: 15, name: '九间房镇', lng: 109.458, lat: 34.152, population: 5600, density: 'low', type: '镇', male: 3000, female: 2600, households: 1800 },
  { id: 16, name: '厚镇', lng: 109.482, lat: 34.208, population: 4900, density: 'low', type: '镇', male: 2600, female: 2300, households: 1600 },
  { id: 17, name: '三官庙镇', lng: 109.355, lat: 34.215, population: 6300, density: 'low', type: '镇', male: 3400, female: 2900, households: 2000 },
  { id: 18, name: '安村镇', lng: 109.295, lat: 34.152, population: 8200, density: 'low', type: '镇', male: 4400, female: 3800, households: 2600 },
  { id: 19, name: '孟村镇', lng: 109.275, lat: 34.168, population: 7100, density: 'low', type: '镇', male: 3800, female: 3300, households: 2300 }
]

// 总人口
export const totalPopulation = townshipsData.reduce((sum, t) => sum + t.population, 0)

// ==================== KPI指标 ====================
export const getKpisData = () => [
  { title: '流动人口总数', value: totalPopulation, change: 1250, unit: '人', icon: '👥' },
  { title: '今日新增', value: 347, change: 12, unit: '人', icon: '📈' },
  { title: '今日注销', value: 89, change: -5, unit: '人', icon: '📉' },
  { title: '登记覆盖率', value: 94.2, change: 1.2, unit: '%', icon: '✅' }
]

// ==================== 乡镇人口排行 ====================
export const getTownshipRank = () => {
  return [...townshipsData]
    .sort((a, b) => b.population - a.population)
    .slice(0, 8)
    .map((t, idx) => ({
      rank: (idx + 1).toString().padStart(2, '0'),
      name: t.name,
      population: t.population,
      percent: (t.population / totalPopulation) * 100
    }))
}


// 获取政策列表
export const getPolicies = () => {
  return [
    { id: 1, tag: '居住证', title: '居住证办理指南', description: '流动人口居住登记满6个月后可申领居住证，享受子女入学、医保等权益', date: '2026-03-15' },
    { id: 2, tag: '就业', title: '职业技能培训补贴', description: '符合条件的流动人口可申请最高2000元职业技能培训补贴', date: '2026-03-10' },
    { id: 3, tag: '教育', title: '随迁子女入学政策', description: '持有居住证可申请就近入学，享受同城待遇', date: '2026-03-05' }
  ]
}

// 获取服务资源
export const getResources = () => {
  return [
    { icon: '🏥', name: '蓝田县人民医院', address: '蓝关街道健康路1号', phone: '029-82720000' },
    { icon: '🏫', name: '蓝田县初级中学', address: '三里镇文教路8号', phone: '029-82730000' },
    { icon: '👮', name: '城关派出所', address: '蓝关街道新城路66号', phone: '029-8272110' },
    { icon: '🏢', name: '流动人口服务中心', address: '蓝关街道政务大厅3楼', phone: '029-82712345' }
  ]
}


// ==================== 预警数据 ====================
export const getWarningsData = () => [
  { id: 1, title: '华胥镇聚集风险', description: '工业园区近7天新增流动人口156人，已达预警阈值', time: '10分钟前', level: 'high', location: '华胥镇' },
  { id: 2, title: '汤峪镇数据异常', description: '旅游区登记数据与公安系统比对存在8条信息不一致', time: '25分钟前', level: 'medium', location: '汤峪镇' },
  { id: 3, title: '葛牌镇重点人员', description: '新增流动人口中发现1名重点人员，已标记关注', time: '1小时前', level: 'high', location: '葛牌镇' },
  { id: 4, title: '蓝关街道重复登记', description: '发现同一身份证重复登记3次，请核实', time: '2小时前', level: 'medium', location: '蓝关街道' },
  { id: 5, title: '洩湖镇信息不全', description: '5条登记记录缺少联系电话，请补充', time: '3小时前', level: 'low', location: '洩湖镇' }
]

// ==================== 今日动态 ====================
export const getTodayStats = () => ({
  newCount: 347,
  cancelCount: 89,
  pendingCount: 23
})

export const getRecentActivities = () => [
  { id: 1, time: '09:23', desc: '蓝关街道新增登记 32人' },
  { id: 2, time: '08:45', desc: '华胥镇工业园区批量导入 56人' },
  { id: 3, time: '08:12', desc: '汤峪镇旅游区注销 12人' },
  { id: 4, time: '07:56', desc: '系统数据同步完成' },
  { id: 5, time: '07:30', desc: '葛牌镇入户核查 8户' }
]

// ==================== 人口结构数据 ====================

// 年龄分布颜色
export const getAgeDistribution = () => [
  { name: '18岁以下', value: 8.5, color: '#4299e1' },
  { name: '18-30岁', value: 32.4, color: '#667eea' },
  { name: '31-45岁', value: 38.2, color: '#ed8936' },
  { name: '46-60岁', value: 15.6, color: '#38a169' },
  { name: '60岁以上', value: 5.3, color: '#e53e3e' }
]

// 行业分布颜色
export const getIndustryDistribution = () => [
  { name: '建筑业', value: 38.2, color: '#4299e1' },
  { name: '制造业', value: 27.5, color: '#667eea' },
  { name: '服务业', value: 21.3, color: '#ed8936' },
  { name: '交通运输', value: 8.7, color: '#38a169' },
  { name: '其他', value: 4.3, color: '#a0aec0' }
]

// ==================== 流入流出趋势数据 ====================
export const getTrendData = () => ({
  months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  inflow: [1250, 980, 1560, 1420, 1780, 1890, 2120, 2350, 2580, 2720, 2890, 3120],
  outflow: [520, 380, 610, 580, 720, 890, 950, 1020, 1150, 1280, 1420, 1580]
})

// ==================== 陕西省各地市轮廓坐标 ====================
// 陕西省边界主要轮廓点（简化）
export const shaanxiBoundary = [
  [105.48, 32.68], [106.25, 32.95], [107.15, 33.05], [108.35, 33.15], [109.45, 33.25],
  [110.25, 33.35], [110.65, 33.45], [110.85, 33.65], [110.75, 33.85], [110.45, 34.05],
  [110.15, 34.25], [109.85, 34.45], [109.55, 34.65], [109.25, 34.85], [108.95, 35.05],
  [108.65, 35.25], [108.35, 35.45], [108.05, 35.55], [107.75, 35.65], [107.45, 35.75],
  [107.15, 35.65], [106.85, 35.55], [106.55, 35.45], [106.25, 35.35], [105.95, 35.25],
  [105.65, 35.05], [105.48, 34.85], [105.48, 34.45], [105.48, 34.05], [105.48, 33.65],
  [105.48, 33.25], [105.48, 32.68]
]

// 西安市边界轮廓（简化）
export const xianBoundary = [
  [108.65, 33.85], [108.85, 33.92], [109.05, 34.00], [109.25, 34.08], [109.45, 34.15],
  [109.55, 34.22], [109.65, 34.30], [109.55, 34.38], [109.45, 34.45], [109.35, 34.52],
  [109.15, 34.60], [108.95, 34.65], [108.75, 34.62], [108.55, 34.58], [108.45, 34.52],
  [108.35, 34.45], [108.28, 34.38], [108.22, 34.30], [108.18, 34.22], [108.15, 34.15],
  [108.18, 34.08], [108.22, 34.00], [108.28, 33.92], [108.65, 33.85]
]

// 西安市各区县中心点坐标（用于标注）
export const xianDistricts = [
  { name: '新城区', lng: 108.96, lat: 34.27, population: 620000 },
  { name: '碑林区', lng: 108.94, lat: 34.23, population: 756000 },
  { name: '莲湖区', lng: 108.94, lat: 34.27, population: 698000 },
  { name: '灞桥区', lng: 109.06, lat: 34.27, population: 589000 },
  { name: '未央区', lng: 108.95, lat: 34.29, population: 825000 },
  { name: '雁塔区', lng: 108.95, lat: 34.22, population: 1290000 },
  { name: '阎良区', lng: 109.23, lat: 34.66, population: 285000 },
  { name: '临潼区', lng: 109.21, lat: 34.37, population: 675000 },
  { name: '长安区', lng: 108.94, lat: 34.16, population: 1090000 },
  { name: '高陵区', lng: 109.09, lat: 34.53, population: 358000 },
  { name: '鄠邑区', lng: 108.61, lat: 34.11, population: 556000 },
  { name: '蓝田县', lng: 109.32, lat: 34.15, population: totalPopulation },
  { name: '周至县', lng: 108.22, lat: 34.16, population: 562000 }
]

// ==================== 蓝田县各乡镇点位 ====================
export const getTownshipPoints = () => {
  return townshipsData.map(t => ({
    id: t.id,
    name: t.name,
    lng: t.lng,
    lat: t.lat,
    population: t.population,
    density: t.density,
    type: t.type
  }))
}

// ==================== 导出所有数据 ====================
export default {
  townshipsData,
  totalPopulation,
  getKpisData,
  getTownshipRank,
  getWarningsData,
  getTodayStats,
  getRecentActivities,
  getAgeDistribution,
  getIndustryDistribution,
  getTrendData,
  shaanxiBoundary,
  xianBoundary,
  xianDistricts,
  getTownshipPoints
}