'use strict'

const $ = id => document.getElementById(id)
const emptyWorkspace = $('workspace').cloneNode(true)
let session

function message(id, text = '') {
  $(id).textContent = text
  $(id).hidden = !text
}

function logout(reason = '') {
  clearInterval(session?.timer)
  session?.controller.abort()
  session = null
  $('workspace').replaceWith(emptyWorkspace.cloneNode(true))
  $('session').hidden = true
  $('identity').textContent = $('token').value = ''
  $('login').hidden = $('submit').disabled = false
  message('loginError', reason)
}

$('logout').onclick = () => logout()
window.addEventListener('pagehide', () => logout())

async function request(s, action) {
  const path = action === 'me' ? '/me' : '/tenants/' + encodeURIComponent(s.tenant) + '/' + action
  const response = await fetch(path, {
    method: action === 'run-inspect' ? 'POST' : 'GET',
    headers: {Authorization: 'Bearer ' + s.token},
    signal: s.controller.signal, redirect: 'error', cache: 'no-store'
  })
  if (response.status === 401 || response.status === 403) {
    if (s === session) logout(response.status === 401 ? '401 · 令牌无效，请重新登录。' : '403 · 无权访问该租户。')
    throw Error()
  }
  const data = await response.json()
  if (response.status === 409) throw Error('请联系管理员注册 AIP。')
  if (!response.ok && response.status !== 429) throw Error('请求失败，HTTP ' + response.status)
  if (s !== session) throw Error()
  if (action !== 'me' && (data.bill || data).tenant !== s.tenant) throw Error('账单或清单所属租户不匹配。')
  return data
}

function element(tag, text) {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}

function renderFile(s) {
  const stage = s.station
  const docs = s.skill ? s.pack.skills : stage.prompts
  const select = $('documents')
  select.hidden = docs.length < 2
  select.replaceChildren(...docs.map(d => element('option', d.path)))
  select.selectedIndex = s.index
  select.onchange = () => { s.index = select.selectedIndex; renderFile(s) }
  const doc = docs[s.index]
  $('prompt').setAttribute('aria-pressed', !s.skill)
  $('skill').setAttribute('aria-pressed', !!s.skill)
  const linked = stage.skill_paths.includes(doc.path)
  $('path').textContent = doc.path + (s.skill ? (linked ? ' · 当前工位已引用' : ' · 流水线技能包') : '')
  $('raw').textContent = s.raw ? '返回阅读' : '查看原文'
  const view = $('content')
  if (s.raw) return view.replaceChildren(element('pre', doc.content))
  view.replaceChildren()
  for (const line of doc.content.replace(/^---\n[\s\S]*?\n---\n/, '').split('\n')) {
    if (!line) continue
    const tag = line.startsWith('# ') ? 'h2' : line.startsWith('## ') ? 'h3' : 'p'
    view.append(element(tag, line.replace(/^##? /, '')))
  }
}

function renderPack(s, pack) {
  s.pack = pack
  const edges = pack.revision.Graphs[pack.revision.Root].Edges || []
  const loop = edges.find(e => e.Loop)
  const stages = new Map(pack.stations.map(st => [st.stage_id, st]))
  const chain = new Set()
  let stage = stages.get(pack.entry)
  while (stage && !chain.has(stage)) {
    chain.add(stage)
    stage = stages.get(edges.find(e => e.From.Node === stage.stage_id && !e.Loop)?.To.Node)
  }
  const linear = chain.size === pack.stations.length && Object.keys(pack.revision.Graphs).length === 1
  const ordered = linear ? [...chain] : pack.stations
  $('pipeline').textContent = pack.id + ' · ' + ordered.length + ' 个工位'
  $('loop').hidden = !linear || !loop || !stages.has(loop.From.Node)
  if (!$('loop').hidden) $('rework').textContent = '最多返工 ' + stages.get(loop.From.Node).max_rework + ' 次'
  $('skill').disabled = !pack.skills.length
  $('skill').textContent = '技能包 (' + pack.skills.length + ')'
  const graph = $('graph')
  graph.replaceChildren()
  for (const [i, current] of ordered.entries()) {
    if (linear && i) graph.append(Object.assign(document.createElement('span'), {className: 'arrow'}))
    const button = element('button', current.prompts[0].content.split('\n')[0].replace(/^# /, ''))
    button.className = 'node'
    button.append(element('span', linear ? current.stage_id : current.graph_id + '/' + current.stage_id))
    button.onclick = () => {
      s.station = current
      s.index = 0
      s.skill = s.raw = false
      for (const node of graph.querySelectorAll('button')) node.setAttribute('aria-pressed', node === button)
      renderFile(s)
    }
    graph.append(button)
  }
  graph.querySelector('button').click()
}

function renderBill(bill) {
  for (const [key, used, unit] of [['runs', bill.runs, '次'], ['seconds', bill.total_seconds, '秒']]) {
    const limit = bill.limits['max_' + key]
    $(key).max = limit || 1
    $(key).value = limit ? Math.min(used, limit) : 1
    $(key + 'Text').textContent = Number(used.toFixed(3)) + ' / ' + limit.toLocaleString('zh-CN') + ' ' + unit
  }
  $('bill').textContent = JSON.stringify(bill, null, 2)
  $('updated').className = 'live'
  $('updated').textContent = new Date().toLocaleTimeString('zh-CN', {hour12: false}) + ' 更新'
  if (bill.remaining_runs && bill.remaining_seconds && $('notice').textContent.startsWith('429')) message('notice')
}

async function refresh(s) {
  if (s.busy || s.running) return
  const revision = s.revision
  s.busy = $('refresh').disabled = true
  try {
    const bill = await request(s, 'bill')
    if (s === session && revision === s.revision) renderBill(bill)
  } catch {
    if (s === session && revision === s.revision) {
      $('updated').className = ''
      $('updated').textContent = '更新失败，请刷新'
    }
  } finally {
    if (s === session) s.busy = $('refresh').disabled = false
  }
}

async function run(s) {
  s.revision++
  s.running = $('run').disabled = true
  $('runLabel').textContent = '正在自省…'
  message('notice')
  message('result')
  try {
    const data = await request(s, 'run-inspect')
    if (s !== session) return
    renderBill(data.bill)
    if (data.exit_code === 4) {
      const limit = data.reason === 'max_runs' ? '次数' : '时长'
      message('notice', '429 · 配额熔断。运行' + limit + '已用尽，本次未启动容器。请联系管理员调整配额。')
      return
    }
    renderPack(s, data.inspect)
    message('result', '自省完成 · 已结算 · 运行 ID ' + data.run_id)
  } catch (err) {
    if (s === session) message('notice', '自省请求失败，请刷新账单核对用量。' + err.message)
  } finally {
    if (s === session) {
      s.running = $('run').disabled = false
      $('runLabel').textContent = '运行容器自省'
    }
  }
}

$('login').onsubmit = async event => {
  event.preventDefault()
  if (session) return
  const token = $('token').value.trim().replace(/^Bearer\s+/i, '')
  $('token').value = ''
  const s = session = {token, revision: 0, controller: new AbortController()}
  $('submit').disabled = true
  message('loginError')
  try {
    s.tenant = (await request(s, 'me')).tenant
    const [catalog, bill] = await Promise.all([request(s, 'catalog'), request(s, 'bill')])
    if (s !== session) return
    renderPack(s, catalog.inspect)
    renderBill(bill)
    $('identity').textContent = s.tenant
    $('login').hidden = true
    $('session').hidden = $('workspace').hidden = false
    $('run').onclick = () => run(s)
    $('refresh').onclick = () => refresh(s)
    $('raw').onclick = () => { s.raw = !s.raw; renderFile(s) }
    for (const id of ['prompt', 'skill']) {
      $(id).onclick = () => { s.skill = id === 'skill'; s.index = 0; s.raw = false; renderFile(s) }
    }
    s.timer = setInterval(() => { if (!s.running && !document.hidden) refresh(s) }, 3000)
  } catch (err) {
    if (s === session) logout('无法加载工作台，请重新登录。' + err.message)
  }
}
