import request from './request'

// ==================== 采集记录 ====================
export const getCollectionList = (params) => {
  return request({ url: '/collection/list', method: 'get', params })
}

export const getCollectionById = (id) => {
  return request({ url: `/collection/${id}`, method: 'get' })
}

export const addCollection = (data) => {
  return request({ url: '/collection/add', method: 'post', data })
}

export const verifyCollection = (id, status, remark) => {
  return request({
    url: `/collection/verify/${id}`,
    method: 'post',
    params: { status, remark }
  })
}

export const deleteCollection = (id) => {
  return request({ url: `/collection/delete/${id}`, method: 'delete' })
}

export const ocrIdCard = (imageBase64) => {
  return request({
    url: '/collection/ocr',
    method: 'post',
    data: { imageBase64 }
  })
}

export const getPendingCount = () => {
  return request({ url: '/collection/pending-count', method: 'get' })
}

// ==================== 服务管理 ====================
export const getPolicies = (tag) => {
  return request({ url: '/service/policies', method: 'get', params: tag ? { tag } : {} })
}

export const getPolicyById = (id) => {
  return request({ url: `/service/policy/${id}`, method: 'get' })
}

export const addPolicy = (data) => {
  return request({ url: '/service/policy/add', method: 'post', data })
}

export const updatePolicy = (data) => {
  return request({ url: '/service/policy/update', method: 'put', data })
}

export const deletePolicy = (id) => {
  return request({ url: `/service/policy/delete/${id}`, method: 'delete' })
}

export const getResources = () => {
  return request({ url: '/service/resources', method: 'get' })
}

export const addResource = (data) => {
  return request({ url: '/service/resource/add', method: 'post', data })
}

export const updateResource = (data) => {
  return request({ url: '/service/resource/update', method: 'put', data })
}

export const deleteResource = (id) => {
  return request({ url: `/service/resource/delete/${id}`, method: 'delete' })
}

export const getFeedbacks = () => {
  return request({ url: '/service/feedbacks', method: 'get' })
}

export const submitFeedback = (content, contact) => {
  return request({ url: '/service/feedback', method: 'post', data: { content, contact } })
}

export const replyFeedback = (id, reply) => {
  return request({ url: `/service/feedback/reply/${id}`, method: 'post', data: { reply } })
}

// ==================== 用户管理 ====================
export const getUserList = (keyword) => {
  return request({ url: '/user/list', method: 'get', params: keyword ? { keyword } : {} })
}

export const getCurrentUser = () => {
  return request({ url: '/user/current', method: 'get' })
}

export const addUser = (data) => {
  return request({ url: '/user/add', method: 'post', data })
}

export const updateUser = (data) => {
  return request({ url: '/user/update', method: 'put', data })
}

export const deleteUser = (id) => {
  return request({ url: `/user/delete/${id}`, method: 'delete' })
}

export const resetPassword = (id) => {
  return request({ url: `/user/reset-password/${id}`, method: 'put' })
}

export const changePassword = (oldPassword, newPassword) => {
  return request({ url: '/user/change-password', method: 'put', data: { oldPassword, newPassword } })
}

export const updateUserStatus = (id, status) => {
  return request({ url: `/user/status/${id}`, method: 'put', params: { status } })
}
