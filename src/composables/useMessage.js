/**
 * 全局消息提示 & 确认对话框
 *
 * 用法：
 *   import { useMessage, showConfirm } from '@/composables/useMessage'
 *   const msg = useMessage()
 *   msg.success('操作成功')
 *   msg.error('出错了')
 *   const ok = await showConfirm('确定删除？')
 */

let container = null

function ensureContainer() {
  if (container) return
  container = document.createElement('div')
  container.id = '__message-container__'
  document.body.appendChild(container)
}

const ICON_MAP = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' }

let uid = 0

function showMessage(type, text, duration) {
  ensureContainer()
  renderMessages()

  const id = ++uid
  appendMessageDOM(id, type, text)

  if (duration > 0) {
    setTimeout(() => removeMessage(id), duration)
  }
  return id
}

// ========== 纯 DOM 实现（不依赖 createApp） ==========

function appendMessageDOM(id, type, text) {
  const wrapper = container.querySelector('.msg-wrapper')
  if (!wrapper) return

  const el = document.createElement('div')
  el.className = `msg-item msg-${type}`
  el.setAttribute('data-msg-id', id)
  el.innerHTML = `
    <span class="msg-icon">${ICON_MAP[type] || ''}</span>
    <span class="msg-text">${escapeHtml(text)}</span>
    <button class="msg-close" title="关闭">×</button>
  `
  el.querySelector('.msg-close').addEventListener('click', () => removeMessage(id))
  wrapper.appendChild(el)

  // 入场动画
  requestAnimationFrame(() => el.classList.add('msg-in'))
}

function removeMessage(id) {
  const el = container && container.querySelector(`[data-msg-id="${id}"]`)
  if (!el) return
  el.classList.add('msg-out')
  setTimeout(() => {
    if (el.parentNode) el.parentNode.removeChild(el)
  }, 250)
}

function escapeHtml(str) {
  const div = document.createElement('div')
  div.textContent = str
  return div.innerHTML
}

function renderMessages() {
  if (container.querySelector('.msg-wrapper')) return

  const wrapper = document.createElement('div')
  wrapper.className = 'msg-wrapper'
  container.appendChild(wrapper)
}

// ========== 公开 API ==========

export function useMessage() {
  return {
    success(text, duration) { return showMessage('success', text, duration) },
    error(text, duration) { return showMessage('error', text, duration) },
    warning(text, duration) { return showMessage('warning', text, duration) },
    info(text, duration) { return showMessage('info', text, duration) },
  }
}

export function showConfirm(text) {
  return new Promise(function(resolve) {
    ensureContainer()

    let closed = false

    const overlay = document.createElement('div')
    overlay.className = 'confirm-overlay'

    overlay.innerHTML =
      '<div class="confirm-box">' +
        '<div class="confirm-body">' + escapeHtml(text) + '</div>' +
        '<div class="confirm-btns">' +
          '<button class="confirm-cancel">取消</button>' +
          '<button class="confirm-ok">确定</button>' +
        '</div>' +
      '</div>'

    var close = function(result) {
      if (closed) return
      closed = true
      overlay.classList.add('fade-out')
      setTimeout(function() {
        if (overlay.parentNode) document.body.removeChild(overlay)
        resolve(result)
      }, 200)
    }

    overlay.querySelector('.confirm-ok').onclick = function() { close(true) }
    overlay.querySelector('.confirm-cancel').onclick = function() { close(false) }
    overlay.onclick = function(e) {
      if (e.target === overlay) close(false)
    }

    document.body.appendChild(overlay)

    requestAnimationFrame(function() { overlay.classList.add('show') })
  })
}

// ========== 注入全局样式 ==========
;(function injectStyles() {
  if (document.getElementById('__msg-styles__')) return
  var style = document.createElement('style')
  style.id = '__msg-styles__'
  style.textContent = [
    '',
    '/* ====== 消息提示 ====== */',
    '#__message-container__{position:fixed;top:20px;left:50%;transform:translateX(-50%);z-index:9999;pointer-events:none;max-width:420px;width:calc(100% - 32px);}',
    '.msg-wrapper{display:flex;flex-direction:column;align-items:center;gap:8px;}',
    '.msg-item{display:flex;align-items:center;gap:8px;padding:12px 20px;border-radius:10px;font-size:14px;color:#fff;background:#334155;box-shadow:0 4px 16px rgba(0,0,0,.18);pointer-events:auto;min-width:240px;max-width:100%;opacity:0;transform:translateY(-12px) scale(.96);transition:all .28s ease;line-height:1.5;}',
    '.msg-item.msg-in{opacity:1;transform:translateY(0) scale(1);}',
    '.msg-item.msg-out{opacity:0;transform:translateY(-8px) scale(.96);}',
    '.msg-icon{font-size:16px;flex-shrink:0;}',
    '.msg-text{flex:1;word-break:break-word;}',
    '.msg-close{margin-left:8px;background:rgba(255,255,255,.2);border:none;color:#fff;cursor:pointer;border-radius:50%;width:22px;height:22px;font-size:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:background .2s;}',
    '.msg-close:hover{background:rgba(255,255,255,.35);}',
    '.msg-success{background:linear-gradient(135deg,#38a169,#2f855a);}',
    '.msg-error{background:linear-gradient(135deg,#e53e3e,#c53030);}',
    '.msg-warning{background:linear-gradient(135deg,#ed8936,#dd6b20);color:#fff;}',
    '.msg-info{background:linear-gradient(135deg,#2c6b9e,#2a5a85);}',
    '',
    '/* ====== 确认对话框 ====== */',
    '.confirm-overlay{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0);z-index:10000;display:flex;align-items:center;justify-content:center;transition:background .25s ease;}',
    '.confirm-overlay.show{background:rgba(0,0,0,0.45);}',
    '.confirm-overlay.fade-out{background:rgba(0,0,0,0);transition:background .2s ease;}',
    '.confirm-box{background:#fff;border-radius:14px;padding:28px 24px 20px;min-width:300px;max-width:400px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.22);transform:translateY(12px);opacity:0;transition:all .28s ease;}',
    '.confirm-overlay.show .confirm-box{transform:translateY(0);opacity:1;}',
    '.confirm-overlay.fade-out .confirm-box{transform:translateY(8px);opacity:0;}',
    '.confirm-body{font-size:15px;color:#2c3e50;line-height:1.6;margin-bottom:22px;word-break:break-word;}',
    '.confirm-btns{display:flex;justify-content:center;gap:12px;}',
    '.confirm-cancel,.confirm-ok{padding:9px 24px;border-radius:8px;font-size:14px;cursor:pointer;border:none;transition:all .2s;}',
    '.cancel-btn{background:#f1f3f5;color:#495057;}',
    '.confirm-cancel{background:#f1f3f5;color:#495057;}',
    '.confirm-cancel:hover{background:#e4e7ed;}',
    '.confirm-ok{background:#2c6b9e;color:#fff;}',
    '.confirm-ok:hover{background:#255a84;}',
    '',
  ].join('\n')
  document.head.appendChild(style)
})()
