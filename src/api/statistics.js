import request from './request'

// ==================== 变动记录 ====================
export const getChangeList = (params) => {
  return request({ url: '/change/list', method: 'get', params })
}

export const getChangeByPopulation = (populationId) => {
  return request({ url: `/change/population/${populationId}`, method: 'get' })
}

// ==================== 统计分析 ====================
export const getStatisticsOverview = () => {
  return request({ url: '/statistics/overview', method: 'get' })
}

export const getKpis = () => {
  return request({ url: '/population/kpis', method: 'get' })
}

export const getTownshipRank = () => {
  return request({ url: '/population/township-rank', method: 'get' })
}

export const getTrendData = () => {
  return request({ url: '/population/trend', method: 'get' })
}

export const getAgeDistribution = () => {
  return request({ url: '/population/age-distribution', method: 'get' })
}

export const getIndustryDistribution = () => {
  return request({ url: '/population/industry-distribution', method: 'get' })
}
