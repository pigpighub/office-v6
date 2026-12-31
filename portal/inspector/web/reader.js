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
  'release-gate-aip': '版本发布前检查',
  'backup-verify-aip': '备份包核验',
  'novel-v39': '3.9 纯 AI 小说 AIP',
  'novel-aip': '连载小说工坊',
  'agent-maker': '智能体生成器',
  'factory-v2': '第二代工厂'
}
// The internal reader and the search use the same authenticated catalog.
const panel = document.querySelector('#pipeline')
const canvas = panel.querySelector('.canvas')
const allSkills = panel.querySelector('#all-skills')
const inspectFile = pipelineReader(panel)
let packs = {}, etag, index = []

function showOverview() {
  const items = Object.values(packs)
  document.querySelector('#aip-count').textContent = items.length
  document.querySelector('#station-count').textContent = items.reduce((n, p) => n + p.stations.length, 0)
  document.querySelector('#skill-count').textContent = items.reduce((n, p) => n + p.skills.length, 0)
  document.querySelector('#aip-overview').hidden = false
}

function showSyncTime(response) {
  const time = document.querySelector('#synced-at')
  const ms = Date.parse(response.headers.get('X-AIP-Synced-At'))
  if (!Number.isFinite(ms)) {
    time.removeAttribute('datetime')
    time.textContent = '未知'
    return
  }
  const date = new Date(ms)
  time.dateTime = date.toISOString()
  time.textContent = date.toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai', hour12: false, dateStyle: 'medium', timeStyle: 'medium'
  }) + '（北京时间）'
}

function showPipeline(hit) {
  const pack = packs[picker.value]
  const {svg, first} = pipelineSVG(pack, (station, target) => inspectFile(pack, station, target))
  canvas.replaceChildren(svg)
  const summary = panel.querySelector('#pipeline-summary')
  summary.textContent = [pack.version && 'v' + pack.version, pack.stations.length + ' 个工位',
    pack.skills.length + ' 个技能包'].filter(Boolean).join('　')
  summary.title = pack.manifest_sha256
  allSkills.onclick = () => inspectFile(pack, null, allSkills)
  markSelection()
  if (!hit) inspectFile(pack, first?.station, first?.g || allSkills, true)
  else {
    // The SVG and inspect inventory both follow declaration order, including child graphs.
    const node = svg.querySelectorAll('[data-stage]')[hit.position]
    inspectFile(pack, hit.station, node || allSkills, true)
    if (node) {
      const rect = node.getBoundingClientRect()
      canvas.scrollTop += rect.top - canvas.getBoundingClientRect().top - (canvas.clientHeight - rect.height) / 2
    }
  }
}

// Use the authenticated picker's inventory, including newly registered IDs.
const picker = document.querySelector('#pipeline select')
const filters = document.querySelector('#aip-filters')
const categories = [
  {label: '全部'},
  {label: '行政与L4', ids: ['zhengling-aip', 'l4-loop']},
  {label: '工厂与质检', ids: ['aip-factory', 'factory-v2', 'agent-maker', 'skill-auditor-aip', 'doc-hygiene-aip']},
  {label: '运维与门禁', ids: ['quota-guard-aip', 'release-gate-aip', 'backup-verify-aip']},
  {label: '闭源创作', ids: ['novel-v39', 'novel-aip']}
]
const [all] = categories
let category = all
for (const item of categories) {
  const button = element('button', item.label)
  button.type = 'button'
  button.append(element('small'))
  button.onclick = () => {
    const previous = picker.value
    category = item
    listPipelines(previous)
    catalog.open = true
    if (picker.value !== previous) showPipeline()
  }
  filters.append(button)
}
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
function listPipelines(selected) {
  const ids = Object.keys(packs)
  if (category.ids && !category.ids.some(id => Object.hasOwn(packs, id))) category = all
  categories.forEach((item, i) => {
    const button = filters.children[i]
    const count = item.ids ? item.ids.filter(id => Object.hasOwn(packs, id)).length : ids.length
    button.lastElementChild.textContent = count
    button.disabled = !count
    button.setAttribute('aria-pressed', String(item === category))
  })
  filters.hidden = false
  picker.replaceChildren()
  choices.replaceChildren()
  for (const id of ids) {
    if (category.ids && !category.ids.includes(id)) continue
    picker.add(new Option(names[id] ? names[id] + ' · ' + id : id, id))
    if (id === selected) picker.value = id
    const button = document.createElement('button')
    button.type = 'button'
    button.value = id
    button.textContent = names[id] || id
    if (names[id]) button.append(element('small', id))
    button.onclick = () => {
      picker.value = button.value
      picker.dispatchEvent(new Event('change'))
    }
    choices.append(button)
  }
  heading.textContent = `${category.label} AIP（${picker.options.length}）`
  markSelection()
}
picker.closest('.pipeline-bar').after(catalog)
picker.addEventListener('change', () => showPipeline())

function reviewMarkdown(pack) {
  // Keep file names and source text inert, even when they contain Markdown fences.
  function fence(text, min) {
    let size = min
    for (const run of text.matchAll(/`+/g)) size = Math.max(size, run[0].length + 1)
    return '`'.repeat(size)
  }
  function code(value) {
    const text = String(value ?? '').replace(/[\r\n]+/g, ' ')
    if (!text) return '未设置'
    const ticks = fence(text, 1)
    return ticks + (/^`|`$/.test(text) ? ' ' + text + ' ' : text) + ticks
  }
  const lines = [
    `# ${code(names[pack.id] || pack.id)} 审查清单`, '',
    `- AIP ID　${code(pack.id)}`,
    `- 版本　${code(pack.version)}`,
    `- 入口　${code(pack.entry)}`,
    `- 自省包格式　${code(pack.schema_version)}`,
    `- 清单 SHA-256　${code(pack.manifest_sha256)}`,
    `- ${pack.stations.length} 个工位，${pack.skills.length} 个技能包`, '',
    '## 工位和提示词', ''
  ]
  const files = []
  function add(file, kind) {
    const id = files.push({file, kind})
    return `${code(file.name)} · ${code(file.path)} · ${file.bytes} 字节 · SHA-256 ${code(file.sha256)} · [正文 ${id}](#body-${id})`
  }
  const skillIds = new Map(pack.skills.map((file, i) => [file.path, i + 1]))
  pack.stations.forEach((station, i) => {
    lines.push(`### ${i + 1}. ${code(station.stage_id)}`, '',
      `- [ ] 检查工位 ${code(station.graph_id)} / ${code(station.stage_id)} · ${code(station.station_dir)}`)
    for (const file of promptFiles(station)) lines.push(`- [ ] 提示词 ${add(file, '提示词')}`)
    for (const path of station.skill_paths) {
      const n = skillIds.get(path)
      lines.push(`- [技能包 ${n}](#skill-${n}) ${code(pack.skills[n - 1].name)} · ${code(path)}`)
    }
    lines.push('')
  })
  lines.push('## 全部技能包', '')
  if (!pack.skills.length) lines.push('无技能包。', '')
  pack.skills.forEach((file, i) => {
    lines.push(`<a id="skill-${i + 1}"></a>`, '', `- [ ] 技能包 ${i + 1}　${add(file, '技能包')}`, '')
  })
  lines.push('## 正文索引', '')
  files.forEach(({file, kind}, i) => {
    lines.push(`- [正文 ${i + 1}](#body-${i + 1}) ${kind} · ${code(file.path)}`)
  })
  function block(text, language) {
    const ticks = fence(text, 3)
    lines.push(ticks + language, text + (text.endsWith('\n') ? '' : '\n') + ticks, '')
  }
  lines.push('', '## 流水线结构', '')
  const stations = pack.stations.map(({prompts, ...station}) => ({
    ...station, prompts: prompts.map(file => file.path)
  }))
  block(JSON.stringify({revision: pack.revision, stations}, null, 2), 'json')
  lines.push('## 提示词和技能包正文', '')
  files.forEach(({file, kind}, i) => {
    lines.push(`<a id="body-${i + 1}"></a>`, '', `### 正文 ${i + 1} · ${kind} · ${code(file.path)}`, '')
    block(file.content, 'markdown')
  })
  return lines.join('\n')
}

const exportReview = document.querySelector('#export-review')
exportReview.onclick = () => {
  const pack = packs[picker.value]
  if (!pack) return
  const link = document.createElement('a')
  link.download = pack.id.replace(/[^\p{L}\p{N}._-]/gu, '_') + '-审查清单.md'
  link.href = URL.createObjectURL(new Blob([reviewMarkdown(pack)], {type: 'text/markdown;charset=utf-8'}))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

const search = document.querySelector('#aip-search')
const input = search.querySelector('input')
const results = search.querySelector('#aip-results')
const matches = results.querySelector('.matches')

// Shared skills get a separate destination for every binding. Unbound files
// remain accessible via the pack's complete skill list.
function searchIndex(next) {
  const entries = []
  for (const [id, pack] of Object.entries(next)) {
    const skills = new Map(pack.skills.map(file => [file.path, file]))
    const bound = new Set()
    function add(station, position, file, kind) {
      const context = [names[id], id, station?.graph_id, station?.stage_id].filter(Boolean).join(' · ')
      entries.push({id, station, position, file, kind, context})
    }
    pack.stations.forEach((station, i) => {
      for (const file of promptFiles(station)) add(station, i, file, '提示词')
      for (const path of station.skill_paths) {
        bound.add(path)
        add(station, i, skills.get(path), '技能包')
      }
    })
    for (const file of pack.skills) {
      if (!bound.has(file.path)) add(null, -1, file, '技能包')
    }
  }
  return entries
}

function highlight(target, text, pattern) {
  let end = 0
  for (const m of text.matchAll(pattern)) {
    target.append(text.slice(end, m.index), element('mark', m[0]))
    end = m.index + m[0].length
  }
  target.append(text.slice(end))
}

function openMatch(hit, pattern) {
  results.hidden = true
  catalog.open = false
  // Search always covers the full catalog, including uncategorized AIPs.
  if (category.ids && !category.ids.includes(hit.id)) {
    category = all
    listPipelines(hit.id)
  } else picker.value = hit.id
  showPipeline(hit)
  const button = Array.from(document.querySelectorAll('#file-list button'))
    .find(el => el.title === hit.file.path)
  button.click()
  document.querySelector('.modes button:last-child').click()
  const content = document.querySelector('#file-content')
  const pre = content.querySelector('pre')
  pre.replaceChildren()
  highlight(pre, hit.file.content, pattern)
  const path = document.querySelector('#file-info span')
  path.replaceChildren()
  highlight(path, hit.file.path, pattern)
  const title = document.querySelector('#inspect-title')
  if (hit.station) {
    const label = element('span')
    highlight(label, hit.station.stage_id, pattern)
    title.childNodes[1].replaceWith(label)
  }
  button.replaceChildren()
  highlight(button, hit.file.name, pattern)
  content.focus({preventScroll:true})
  button.scrollIntoView({block:'nearest'})
  const first = pre.querySelector('mark')
  if (first) {
    const y = first.getBoundingClientRect().top - content.getBoundingClientRect().top
    content.scrollTop = y - content.clientHeight / 3
  }
  const target = first || button
  if (target.getBoundingClientRect().top < search.getBoundingClientRect().bottom ||
      target.getBoundingClientRect().bottom > innerHeight) target.scrollIntoView({block:'center'})
}

function findMatches() {
  const term = input.value.trim()
  matches.replaceChildren()
  results.hidden = !term
  if (!term) return
  const pattern = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu')
  const query = term.toLowerCase()
  const hits = []
  for (const hit of index) {
    const {file, station, context} = hit
    const at = file.content.search(pattern)
    const named = file.name.search(pattern) >= 0 || station?.stage_id.search(pattern) >= 0
    const path = file.path.search(pattern) >= 0
    if (!named && !path && at < 0 && context.search(pattern) < 0) continue
    // Put the requested AIP ahead of files in other packs that mention it.
    const exact = hit.id.toLowerCase() === query || names[hit.id]?.toLowerCase() === query
    const rank = named ? 0 : at >= 0 ? 1 : 2
    hits.push({hit, at, path, exact, rank})
  }
  const fragment = document.createDocumentFragment()
  for (const {hit, at, path} of hits.sort((a,b) => b.exact - a.exact || a.rank - b.rank)) {
    const row = element('button')
    const context = element('small')
    const title = element('strong')
    highlight(context, hit.context, pattern)
    highlight(title, hit.kind + ' · ' + (path ? hit.file.path : hit.file.name), pattern)
    row.append(context, title)
    if (at >= 0) {
      const text = hit.file.content
      const start = Math.max(0, at - 22), end = at + term.length + 48
      const snippet = element('span')
      highlight(snippet, (start ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : ''), pattern)
      row.append(snippet)
    }
    row.onclick = () => openMatch(hit, pattern)
    fragment.append(row)
  }
  matches.append(fragment)
  matches.scrollTop = 0
  const count = new Set(hits.map(item => item.hit.id)).size
  results.firstElementChild.textContent = count ? `${count} 个 AIP · ${hits.length} 条结果` : '未找到匹配的工位或文件'
}

input.oninput = findMatches
input.onfocus = findMatches
input.onclick = () => { if (results.hidden) findMatches() }
search.addEventListener('focusout', e => {
  if (!search.contains(e.relatedTarget)) results.hidden = true
})
document.addEventListener('keydown', e => {
  if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === '/' && !e.target.matches('input, textarea, select') && !e.target.isContentEditable) {
    e.preventDefault()
    input.focus()
    input.select()
  }
})
search.addEventListener('keydown', e => {
  if (e.isComposing) return
  if (e.key === 'Escape') {
    e.preventDefault()
    input.focus()
    results.hidden = true
  } else if (e.key === 'Enter' && e.target === input) {
    if (results.hidden) findMatches()
    matches.firstElementChild?.click()
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (results.hidden) findMatches()
    const down = e.key === 'ArrowDown'
    const next = e.target === input ? (down ? matches.firstElementChild : matches.lastElementChild)
      : (down ? e.target.nextElementSibling : e.target.previousElementSibling)
    const target = next || input
    target.focus()
  }
})

// Do not restore a previous user's drawer from the back/forward cache.
window.addEventListener('pagehide', () => document.body.replaceChildren())
window.addEventListener('pageshow', e => { if (e.persisted) location.reload() })

let refreshing = false
async function refreshCatalog() {
  if (document.hidden || refreshing) return
  refreshing = true
  try {
    const response = await fetch(catalogURL, {
      cache: 'no-store', headers: etag ? {'If-None-Match': etag} : {},
      signal: AbortSignal.timeout(15000)
    })
    if (response.status === 401 || response.status === 403) {
      document.body.replaceChildren()
      location.replace('/')
    } else if (response.status === 304) {
      showSyncTime(response)
    } else if (response.ok) {
      const next = await response.json()
      const previous = packs[picker.value]
      index = searchIndex(next)
      packs = next
      listPipelines(previous?.id || 'zhengling-aip')
      showOverview()
      showSyncTime(response)
      if (previous?.manifest_sha256 !== packs[picker.value].manifest_sha256) showPipeline()
      input.disabled = false
      exportReview.disabled = false
      if (!results.hidden) {
        input.focus()
        findMatches()
      } else matches.replaceChildren()
      etag = response.headers.get('etag')
    } else throw Error(response.status)
  } catch (error) {
    if (!etag) canvas.textContent = '图谱加载失败，请刷新页面。'
    console.warn('无法刷新流水线', error)
  } finally {
    refreshing = false
  }
}
document.addEventListener('visibilitychange', refreshCatalog)
refreshCatalog()
setInterval(refreshCatalog, 60000)
