'use strict'

// Share the developer site's renderer, without loading its book index or navigation.
document.querySelector('#file-info').setAttribute('data-full-hash', '')
const catalogURL = '/api/v1/production/inspects'
const viewer = showGraphs(catalogURL, {
  'zhengling-aip': '政令 AIP',
  'novel-v39': '3.9 纯 AI 小说 AIP',
  'aip-factory': '标准 AIP 工厂'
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
