import request from './request'

export const getPopulationList = (params) => {
  return request({
    url: '/population/list',
    method: 'get',
    params
  })
}

export const getTownshipRank = () => {
  return request({
    url: '/population/township-rank',
    method: 'get'
  })
}

export const getTrendData = () => {
  return request({
    url: '/population/trend',
    method: 'get'
  })
}

export const getAgeDistribution = () => {
  return request({
    url: '/population/age-distribution',
    method: 'get'
  })
}

export const getIndustryDistribution = () => {
  return request({
    url: '/population/industry-distribution',
    method: 'get'
  })
}

export const addPopulation = (data) => {
  return request({
    url: '/population/add',
    method: 'post',
    data
  })
}

export const updatePopulation = (data) => {
  return request({
    url: '/population/update',
    method: 'put',
    data
  })
}

export const deletePopulation = (id) => {
  return request({
    url: `/population/delete/${id}`,
    method: 'delete'
  })
}