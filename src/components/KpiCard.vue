<template>
    <div class="kpi-card">
      <div class="kpi-title">{{ title }}</div>
      <div class="kpi-value">{{ formattedValue }}</div>
      <div :class="['kpi-change', changeClass]">
        {{ changeIcon }} {{ Math.abs(change) }} {{ unit }}
      </div>
    </div>
  </template>
  
  <script setup>
  import { computed } from 'vue'
  
  const props = defineProps({
    title: {
      type: String,
      required: true
    },
    value: {
      type: Number,
      required: true
    },
    change: {
      type: Number,
      default: 0
    },
    unit: {
      type: String,
      default: ''
    }
  })
  
  const formattedValue = computed(() => {
    return props.value.toLocaleString()
  })
  
  const changeIcon = computed(() => {
    return props.change >= 0 ? '↑' : '↓'
  })
  
  const changeClass = computed(() => {
    return props.change >= 0 ? 'positive' : 'negative'
  })
  </script>
  
  <style scoped>
  .kpi-card {
    background: white;
    border-radius: 20px;
    padding: 20px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    transition: transform 0.2s;
  }
  
  .kpi-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0,0,0,0.08);
  }
  
  .kpi-title {
    font-size: 14px;
    color: #6b7280;
    margin-bottom: 12px;
  }
  
  .kpi-value {
    font-size: 32px;
    font-weight: 700;
    color: #1f2937;
  }
  
  .kpi-change {
    font-size: 12px;
    margin-top: 8px;
  }
  
  .kpi-change.positive {
    color: #10b981;
  }
  
  .kpi-change.negative {
    color: #ef4444;
  }
  </style>