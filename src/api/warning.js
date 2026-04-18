import request from './request'

// ==================== 预警 ====================
export const getWarningList = (params) => {
  return request({ url: '/warning/list', method: 'get', params })
}

export const getWarningById = (id) => {
  return request({ url: `/warning/${id}`, method: 'get' })
}

export const addWarning = (data) => {
  return request({ url: '/warning/add', method: 'post', data })
}

export const handleWarning = (id, handler) => {
  return request({ url: `/warning/handle/${id}`, method: 'post', params: { handler } })
}

export const deleteWarning = (id) => {
  return request({ url: `/warning/delete/${id}`, method: 'delete' })
}

export const getWarningStats = () => {
  return request({ url: '/warning/stats', method: 'get' })
}

export const detectWarnings = () => {
  return request({ url: '/warning/detect', method: 'post' })
}

// ==================== 空置房屋 ====================
export const getVacantHouseList = (params) => {
  return request({ url: '/vacant-house/list', method: 'get', params })
}

export const getVacantHouseById = (id) => {
  return request({ url: `/vacant-house/${id}`, method: 'get' })
}

export const addVacantHouse = (data) => {
  return request({ url: '/vacant-house/add', method: 'post', data })
}

export const updateVacantHouse = (data) => {
  return request({ url: '/vacant-house/update', method: 'put', data })
}

export const deleteVacantHouse = (id) => {
  return request({ url: `/vacant-house/delete/${id}`, method: 'delete' })
}

export const getVacantHouseStatsByLevel = () => {
  return request({ url: '/vacant-house/stats/by-level', method: 'get' })
}

export const getVacantHouseStatsByTownship = () => {
  return request({ url: '/vacant-house/stats/by-township', method: 'get' })
}
