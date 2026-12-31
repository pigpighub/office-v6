'use strict'

// Layout is derived exclusively from the exported revision (including nested graphs).
function pipelineSVG(revision) {
  const ns = 'http://www.w3.org/2000/svg'
  function draw(parent, tag, attrs, text) {
    const node = document.createElementNS(ns, tag)
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
    if (text) node.textContent = text
    parent.append(node)
    return node
  }
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('role', 'img')
  svg.setAttribute('aria-label', revision.GraphID + ' 流水线')
  const defs = draw(svg, 'defs', {})
  const blue = '#1664ff', amber = '#b35414'
  for (const [name, fill] of [['forward', blue], ['back', amber]]) {
    const marker = draw(defs, 'marker', {id:name, markerWidth:7, markerHeight:7, refX:6, refY:3, orient:'auto'})
    draw(marker, 'path', {d:'M0 0L6 3L0 6Z', fill})
  }
  const notes = []
  function flow(parent, id) {
    const graph = revision.Graphs[id]
    const loops = graph.Loops || []
    const boxes = new Map()
    const group = draw(parent, 'g', {})
    const trip = node => loops.some(loop => loop.Trip.Node === node.ID)
    let x = 0, height = 0
    for (const node of [...graph.Nodes].sort((a,b) => trip(a) - trip(b))) {
      const g = draw(group, 'g', {})
      const frame = draw(g, 'rect', {rx:8, fill:trip(node) ? '#fff5ea' : '#f0f6ff', stroke:trip(node) ? amber : '#86adfa'})
      const child = node.Kind === 'graph' && flow(g, node.Target)
      const w = child ? child.width + 34 : Math.max(128, node.ID.length * 10 + 35)
      const h = child ? child.height + 62 : 56
      frame.setAttribute('width', w)
      frame.setAttribute('height', h)
      draw(g, 'text', {x:w/2, y:child ? 26 : 34, fill:trip(node) ? amber : '#163b75'},
        node.ID + (child ? ' · ' + node.Target : ''))
      if (child) child.group.setAttribute('transform','translate(17 42)')
      boxes.set(node.ID, {g, w, h, x, center:x + w/2})
      height = Math.max(height, h)
      x += w + 64
    }
    for (const box of boxes.values()) box.g.setAttribute('transform','translate(' + box.x + ' ' + (height-box.h)/2 + ')')
    const mid = height/2
    function edge(d, back) {
      draw(group, 'path', { d, stroke:back ? amber : blue, fill:'none', 'stroke-width':1.8,
        'marker-end':back ? 'url(#back)' : 'url(#forward)' })
    }
    for (const e of graph.Edges) {
      const a = boxes.get(e.From.Node), b = boxes.get(e.To.Node)
      if (!e.Loop) {
        edge(`M${a.x+a.w} ${mid}H${b.x-3}`, false)
        continue
      }
      const loop = loops.find(l => l.ID === e.Loop)
      const stop = boxes.get(loop.Trip.Node)
      edge(`M${a.center} ${height}v42H${b.center}V${height+3}`, true)
      edge(`M${a.center} 0v-42H${stop.center}V-3`, true)
      draw(group, 'text', {x:(a.center+b.center)/2, y:height+32, fill:amber}, '返工 ≤ ' + loop.Limit)
      draw(group, 'text', {x:(a.center+stop.center)/2, y:-52, fill:amber}, '超限')
      notes.push(loop.ID + ' 回流上限 ' + loop.Limit + '，超限进入 ' + loop.Trip.Node)
    }
    return {group, width:x - 64, height}
  }
  const root = flow(svg, revision.Root)
  svg.setAttribute('viewBox', `-24 -86 ${root.width+48} ${root.height+164}`)
  svg.setAttribute('width', root.width + 48)
  svg.setAttribute('text-anchor', 'middle')
  return {svg, notes}
}

async function showGraphs() {
  const panel = document.querySelector('#pipeline')
  const picker = panel.querySelector('select')
  const canvas = panel.querySelector('.canvas')
  if (picker.options.length) return
  try {
    const response = await fetch('graphs.json')
    if (!response.ok) throw Error(response.status)
    const graphs = await response.json()
    for (const name of Object.keys(graphs)) picker.add(new Option(name,name))
    picker.onchange = () => {
      const {svg, notes} = pipelineSVG(graphs[picker.value])
      canvas.replaceChildren(svg)
      panel.querySelector('p').textContent = notes.join(' · ')
      const example = panel.querySelector('a#example-link')
      example.textContent = '查看 ' + picker.value + ' 实战教程 →'
      example.href = picker.value === 'agent-maker' ? '#doc-04-p3' : '#doc-04-p4'
    }
    picker.onchange()
  } catch (error) {
    console.error(error)
    canvas.textContent = '图谱加载失败，请刷新页面。'
  }
}
