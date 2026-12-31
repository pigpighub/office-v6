'use strict'

// A station's own SKILL.md also occurs in the recursive Markdown inventory.
function promptFiles(station) {
  return station.prompts.filter(file => !station.skill_paths.includes(file.path))
}

// Inspect enumerates stations in declaration order, descending into each child.
// A named workflow's graph_id can differ from the compiler key (e.g. main.3).
function pipelineSVG(pack, open) {
  const revision = pack.revision
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('role', 'group')
  svg.setAttribute('aria-label', pack.id + ' 流水线')
  function draw(parent, tag, attrs, text) {
    const el = document.createElementNS(svg.namespaceURI, tag)
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value)
    if (text !== undefined) el.textContent = text
    parent.append(el)
    return el
  }
  const defs = draw(svg, 'defs', {})
  for (const [id, fill] of [['forward','#487fea'], ['back','#c26a22']]) {
    const marker = draw(defs, 'marker', {id, markerWidth:7, markerHeight:7, refX:6, refY:3, orient:'auto'})
    draw(marker, 'path', {d:'M0 0L6 3L0 6Z', fill})
  }
  function edge(parent, d, back = false) {
    draw(parent, 'path', {d, fill:'none', stroke:back ? '#c26a22' : '#487fea',
      'stroke-width':1.6, 'marker-end':back ? 'url(#back)' : 'url(#forward)'})
  }
  function action(g, station, label) {
    g.setAttribute('role', 'button')
    g.setAttribute('tabindex', 0)
    g.setAttribute('aria-label', label)
    g.setAttribute('aria-pressed', 'false')
    g.setAttribute('aria-controls', 'inspector')
    g.onclick = () => open(station, g)
    g.onkeydown = event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        g.onclick()
      }
    }
  }
  let cursor = 0
  function flow(parent, key) {
    const graph = revision.Graphs[key]
    const group = draw(parent, 'g', {})
    const wires = draw(group, 'g', {})
    const boxes = new Map()
    const loops = graph.Loops || []
    let y = 0, left = 126, right = 126, entry
    for (const node of graph.Nodes) {
      if (loops.some(loop => loop.Trip.Node === node.ID)) continue
      const row = draw(group, 'g', {transform:'translate(0 ' + y + ')'})
      const g = draw(row, 'g', {})
      let h = 52, half = 126, entryNode
      if (node.Kind === 'graph') {
        const child = flow(row, node.Target)
        child.group.setAttribute('transform','translate(0 36)')
        left = Math.max(left, child.left + 14)
        right = Math.max(right, child.right + 14)
        h = child.height + 50
        draw(g, 'rect', {x:-child.left-14, width:child.left+child.right+28, height:h, rx:12, class:'subgraph'})
        draw(g, 'text', {x:-child.left, y:23, class:'group-title'}, node.ID + ' · 子图 ' + node.Target)
        half = child.left + 14
        entryNode = child.entry
        if (entryNode) action(g, entryNode.station, '打开子图 ' + node.ID)
      } else if (node.ID.startsWith('$')) {
        draw(g, 'rect', {x:-half, width:half*2, height:h, rx:8, class:'system-node'})
        draw(g, 'text', {x:0, y:32, 'text-anchor':'middle'}, node.ID)
      } else {
        const station = pack.stations[cursor++]
        if (station?.stage_id !== node.ID) throw Error('工位与图谱不一致 ' + key + '/' + node.ID)
        entryNode = {station, g}
        g.dataset.stage = station.stage_id
        g.dataset.graph = station.graph_id
        const counts = ['提示词 ' + promptFiles(station).length, '技能 ' + station.skill_paths.length]
        action(g, station, [node.ID, ...counts].join('，'))
        draw(g, 'rect', {x:-half, width:half*2, height:h, rx:9, class:'station-box'})
        draw(g, 'circle', {cx:-107, cy:26, r:4, class:'port'})
        const label = draw(g, 'text', {x:-94, y:31, class:'stage-name'}, node.ID)
        if (node.ID.length > 12) {
          label.setAttribute('textLength', 92)
          label.setAttribute('lengthAdjust', 'spacingAndGlyphs')
        }
        counts.forEach((count,i) => {
          const x = 4 + i*58
          draw(g, 'rect', {x, y:15, width:54, height:22, rx:5, class:'badge'})
          draw(g, 'text', {x:x+27, y:30, class:'count', 'text-anchor':'middle'}, count)
        })
      }
      if (!entry || node.ID === revision.Bindings?.[key]?.Inputs?.in?.[0]?.Node) entry = entryNode
      boxes.set(node.ID, {y, half, mid:y+h/2, bottom:y+h, station:entryNode?.station})
      y += h + 32
    }
    for (const e of graph.Edges || []) {
      const a = boxes.get(e.From.Node), b = boxes.get(e.To.Node)
      if (!e.Loop) {
        edge(wires, 'M0 ' + a.bottom + 'V' + (b.y-2))
        continue
      }
      const loop = loops.find(l => l.ID === e.Loop)
      const lane = left + 36 + loops.indexOf(loop)*34
      edge(wires, `M-126 ${a.mid}H-${lane}V${b.mid}H-${b.half+2}`, true)
      const mid = (a.mid+b.mid)/2
      draw(group, 'text', {transform:`translate(-${lane+7} ${mid}) rotate(-90)`, class:'loop-label'},
        '返工 ≤ ' + a.station.max_rework + ' 次')
      edge(wires, `M126 ${a.mid}h27`, true)
      const trip = draw(group,'g',{transform:`translate(156 ${a.mid-20})`})
      draw(trip, 'title', {}, loop.Trip.Node + ' · 第 ' + loop.Limit + ' 次失败时熔断')
      draw(trip, 'rect', {width:64, height:40, rx:8, class:'trip-box'})
      draw(trip, 'text', {x:32, y:25, class:'loop-label'}, '超限')
      action(trip, a.station, loop.Trip.Node + '，查看返工工位')
    }
    if (loops.length) {
      left += 26 + loops.length*34
      right = Math.max(right, 220)
    }
    return {group, height:y-32, left, right, entry}
  }
  const root = flow(svg, revision.Root)
  const side = Math.max(root.left, root.right) + 12
  svg.setAttribute('viewBox', [-side,-6,2*side,root.height+12].join(' '))
  svg.setAttribute('width', 2*side)
  return {svg, first:root.entry}
}

function pipelineReader(panel) {
  const drawer = panel.querySelector('#inspector')
  const title = drawer.querySelector('h2')
  const meta = drawer.querySelector('dl')
  const list = drawer.querySelector('#file-list')
  const content = drawer.querySelector('#file-content')
  const info = drawer.querySelector('#file-info')
  const copy = drawer.querySelector('#file-copy')
  const [markdown, raw] = drawer.querySelectorAll('.modes button')
  let current, trigger, timer
  function render(source) {
    markdown.setAttribute('aria-pressed', !source)
    raw.setAttribute('aria-pressed', source)
    if (source) {
      content.replaceChildren(element('pre', current.content))
    } else {
      // Keep YAML front matter out of Markdown's horizontal rule / heading syntax.
      const front = current.content.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/)
      content.replaceChildren(parse(front ? current.content.slice(front[0].length) : current.content))
      if (front) {
        const metadata = element('details', '', 'front-matter')
        metadata.append(element('summary', '文件元数据'), element('pre', front[1]))
        content.prepend(metadata)
      }
      for (const table of content.querySelectorAll('table')) {
        const box = element('div', '', 'table-scroll')
        table.before(box)
        box.append(table)
      }
    }
    content.scrollTop = 0
  }
  markdown.onclick = () => render(false)
  raw.onclick = () => render(true)
  const resetCopy = () => copy.replaceChildren(icon('copy'), '复制原文')
  copy.onclick = async () => {
    const file = current
    let ok = true
    try {
      await navigator.clipboard.writeText(file.content)
    } catch {
      render(true)
      const selection = window.getSelection()
      selection.selectAllChildren(content.firstChild)
      ok = document.execCommand('copy')
      if (ok) selection.removeAllRanges()
    }
    if (file !== current) return
    clearTimeout(timer)
    copy.replaceChildren(icon(ok ? 'check' : 'copy'), ok ? '已复制' : '请手动复制')
    timer = setTimeout(resetCopy, 1800)
  }
  function select(file, button) {
    current = file
    resetCopy()
    list.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', false)
    button.setAttribute('aria-pressed', true)
    info.replaceChildren(element('span', file.path), element('span', file.bytes + ' 字节'),
      element('span', 'SHA-256 ' + (info.hasAttribute('data-full-hash') ? file.sha256 : file.sha256.slice(0,12))))
    info.lastChild.title = file.sha256
    render(raw.getAttribute('aria-pressed') === 'true')
  }
  function close() {
    drawer.hidden = true
    trigger?.setAttribute('aria-pressed', false)
    trigger?.focus({preventScroll:true})
    trigger = null
  }
  drawer.querySelector('#inspect-close').onclick = close
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !drawer.hidden) close()
  })
  return (pack, station, target, initial = false) => {
    trigger?.setAttribute('aria-pressed', false)
    trigger = target
    trigger.setAttribute('aria-pressed', true)
    drawer.hidden = false
    meta.hidden = !station
    meta.replaceChildren()
    title.replaceChildren(icon(station ? 'flow' : 'box'), station ? station.stage_id : '全部技能包')
    const skills = station ? station.skill_paths.map(path => pack.skills.find(s => s.path === path)) : pack.skills
    if (station) {
      const graphId = element('span', station.graph_id, 'version')
      graphId.title = 'graph_id'
      title.title = 'stage_id'
      title.append(graphId)
      for (const key of ['station_dir','lifecycle','report','timeout','max_rework']) {
        const item = element('div')
        item.append(element('dt', key), element('dd', String(station[key]) || '未设置'))
        meta.append(item)
      }
    } else title.removeAttribute('title')
    list.replaceChildren()
    current = null
    for (const [name, files] of [['提示词',station ? promptFiles(station) : []], ['技能包',skills]]) {
      if (!files.length) continue
      const row = element('div')
      row.append(element('span', name))
      for (const file of files) {
        const button = element('button', file.name)
        button.title = file.path
        button.setAttribute('aria-pressed', false)
        button.onclick = () => select(file, button)
        row.append(button)
        if (!current) select(file, button)
      }
      list.append(row)
    }
    drawer.querySelector('#file-pane').hidden = !current
    if (!current) list.append('当前 AIP 暂无技能包。')
    list.scrollTop = 0
    if (!initial && matchMedia('(max-width: 960px)').matches) {
      title.focus({preventScroll:true})
      drawer.scrollIntoView({block:'start'})
    }
  }
}

async function showGraphs(url = 'inspects.json', names = {'zhengling-aip':'政令 AIP'}) {
  const panel = document.querySelector('#pipeline')
  const picker = panel.querySelector('select')
  const canvas = panel.querySelector('.canvas')
  const all = panel.querySelector('#all-skills')
  if (picker.options.length) return
  try {
    const response = await fetch(url)
    if (!response.ok) throw Error(response.status)
    let packs = await response.json()
    const inspect = pipelineReader(panel)
    function update(next) {
      const id = picker.value
      const previous = packs[id]?.manifest_sha256
      packs = next
      picker.replaceChildren()
      for (const key of Object.keys(packs)) picker.add(new Option(names[key] ? names[key] + ' · ' + key : key, key))
      if (Object.hasOwn(packs, id)) picker.value = id
      else if (packs['zhengling-aip']) picker.value = 'zhengling-aip'
      if (!id || id !== picker.value || previous !== packs[id].manifest_sha256) picker.onchange()
    }
    picker.onchange = () => {
      const pack = packs[picker.value]
      const {svg, first} = pipelineSVG(pack, (station,g) => inspect(pack, station, g))
      canvas.replaceChildren(svg)
      const summary = panel.querySelector('#pipeline-summary')
      summary.textContent = [pack.version && 'v' + pack.version, pack.stations.length + ' 个工位',
        pack.skills.length + ' 个技能包'].filter(Boolean).join('　')
      summary.title = pack.manifest_sha256
      all.onclick = () => inspect(pack, null, all)
      const example = panel.querySelector('#example-link')
      const tutorial = {'agent-maker':'#doc-04-p3','factory-v2':'#doc-04-p4'}[pack.id]
      example.hidden = !tutorial
      if (tutorial) example.href = tutorial
      inspect(pack, first?.station, first?.g || all, true)
    }
    update(packs)
    return {update, etag: response.headers.get('etag')}
  } catch (error) {
    console.error(error)
    canvas.textContent = '图谱加载失败，请刷新页面。'
  }
}
