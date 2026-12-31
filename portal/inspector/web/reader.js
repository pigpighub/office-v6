'use strict'

// Share the developer site's renderer, without loading its book index or navigation.
document.querySelector('#file-info').setAttribute('data-full-hash', '')
const catalogURL = '/api/v1/production/inspects'
const names = {
  __proto__: null,
  'zhengling-aip': '政令 AIP',
  'l4-loop': 'L4 自动编排桥',
  'aip-factory': '标准 AIP 工厂',
  'quota-guard-aip': '额度与积分巡检',
  'skill-auditor-aip': '技能算法审查官',
  'doc-hygiene-aip': '文档巡检',
  'novel-v39': '3.9 纯 AI 小说 AIP',
  'novel-aip': '连载小说工坊',
  'agent-maker': '智能体生成器',
  'factory-v2': '第二代工厂'
}
const viewer = showGraphs(catalogURL, names)

// Use the authenticated picker's inventory, including newly registered IDs.
const picker = document.querySelector('#pipeline select')
const catalog = document.createElement('details')
catalog.id = 'aip-catalog'
const heading = document.createElement('summary')
const choices = document.createElement('div')
catalog.append(heading, choices)
function markSelection() {
  for (const button of choices.children) {
    button.setAttribute('aria-pressed', String(button.value === picker.value))
  }
}
function listPipelines() {
  heading.textContent = `全部 AIP（${picker.options.length}）`
  choices.replaceChildren()
  for (const option of picker.options) {
    const button = document.createElement('button')
    button.type = 'button'
    button.value = option.value
    button.textContent = names[option.value] || option.value
    if (names[option.value]) {
      const id = document.createElement('small')
      id.textContent = option.value
      button.append(id)
    }
    button.onclick = () => {
      picker.value = button.value
      picker.dispatchEvent(new Event('change'))
    }
    choices.append(button)
  }
  markSelection()
}
viewer.then(state => {
  if (!state) return
  picker.closest('.pipeline-bar').after(catalog)
  picker.addEventListener('change', markSelection)
  listPipelines()
})

// Do not restore a previous user's drawer from the back/forward cache.
window.addEventListener('pagehide', () => document.body.replaceChildren())
window.addEventListener('pageshow', e => { if (e.persisted) location.reload() })

let refreshing = false
async function refreshCatalog() {
  if (document.hidden || refreshing) return
  refreshing = true
  try {
    const state = await viewer
    if (!state) return
    const response = await fetch(catalogURL, {
      cache: 'no-store', headers: state.etag ? {'If-None-Match': state.etag} : {},
      signal: AbortSignal.timeout(15000)
    })
    if (response.status === 401 || response.status === 403) {
      document.body.replaceChildren()
      location.replace('/')
    } else if (response.ok) {
      state.update(await response.json())
      listPipelines()
      state.etag = response.headers.get('etag')
    }
  } catch (error) {
    console.warn('无法刷新流水线', error)
  } finally {
    refreshing = false
  }
}
document.addEventListener('visibilitychange', refreshCatalog)
setInterval(refreshCatalog, 60000)
