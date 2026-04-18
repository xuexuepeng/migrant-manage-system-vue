<template>
    <div class="warning-item">
      <div class="warning-icon">⚠️</div>
      <div class="warning-content">
        <div class="warning-title-text">{{ title }}</div>
        <div class="warning-desc">{{ description }}</div>
      </div>
      <div class="warning-time">{{ time }}</div>
    </div>
  </template>
  
  <script setup>
  defineProps({
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    time: {
      type: String,
      required: true
    }
  })
  </script>
  
  <style scoped>
  .warning-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    background: #fef2f2;
    border-radius: 12px;
    border-left: 4px solid #ef4444;
  }
  
  .warning-icon {
    width: 32px;
    height: 32px;
    background: #fee2e2;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
  }
  
  .warning-content {
    flex: 1;
  }
  
  .warning-title-text {
    font-weight: 600;
    color: #991b1b;
    margin-bottom: 4px;
  }
  
  .warning-desc {
    font-size: 12px;
    color: #6b7280;
  }
  
  .warning-time {
    font-size: 11px;
    color: #9ca3af;
  }
  </style>