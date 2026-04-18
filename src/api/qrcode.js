// src/api/qrcode.js
import request from '@/utils/request'

// 生成统一登记二维码（社区级）
export const getUnifiedQRCode = () => {
  return request({
    url: '/api/qrcode/unified',
    method: 'get'
  })
}

// 生成个人专属二维码（申报成功后）
export const generatePersonalQRCode = (data) => {
  return request({
    url: '/api/qrcode/personal',
    method: 'post',
    data
  })
}

// 通过专属二维码查询个人信息
export const getInfoByQRCode = (qrToken) => {
  return request({
    url: `/api/qrcode/info/${qrToken}`,
    method: 'get'
  })
}

// 更新个人信息（通过专属二维码）
export const updateInfoByQRCode = (qrToken, data) => {
  return request({
    url: `/api/qrcode/update/${qrToken}`,
    method: 'put',
    data
  })
}

// 获取个人申报记录
export const getPersonalRecords = (qrToken) => {
  return request({
    url: `/api/qrcode/records/${qrToken}`,
    method: 'get'
  })
}

// 验证二维码有效性
export const verifyQRCode = (qrToken) => {
  return request({
    url: `/api/qrcode/verify/${qrToken}`,
    method: 'get'
  })
}