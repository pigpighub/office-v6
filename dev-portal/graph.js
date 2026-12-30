const panel = document.querySelector('#pipeline')
const picker = panel.querySelector('select')
const canvas = panel.querySelector('div')

function render(revision) {
  const labels = []
  function flow(id) {
    const graph = revision.Graphs[id]
    const row = document.createElement('div')
    row.className = 'flow'
    const boxes = new Map()
    const trips = new Set((graph.Loops || []).map(loop => loop.Trip.Node))
    const nodes = [...graph.Nodes].sort((a,b) => Number(trips.has(a.ID)) - Number(trips.has(b.ID)))
    for (const node of nodes) {
      const box = document.createElement('div')
      box.textContent = node.ID
      if (node.Kind === 'graph') {
        box.append(' · ' + node.Target, flow(node.Target))
      }
      boxes.set(node.ID, box)
      row.append(box)
    }
    for (const loop of graph.Loops || []) {
      row.classList.add('loop')
      const trip = boxes.get(loop.Trip.Node)
      trip.style.marginLeft = '32px'
      trip.prepend('超限 · ')
      labels.push(loop.ID + ' 回流上限 ' + loop.Limit + '，超限进入 ' + loop.Trip.Node)
    }
    for (const edge of graph.Edges) {
      const back = Boolean(edge.Loop)
      const arrow = document.createElementNS('http://www.w3.org/2000/svg','svg')
      arrow.setAttribute('viewBox','0 0 60 40')
      arrow.setAttribute('aria-label',edge.From.Node + ' → ' + edge.To.Node)
      arrow.innerHTML = back
        ? '<path d="M59 0V30H1V2m-1 6 1-6 1 6" vector-effect="non-scaling-stroke" stroke="#ba521c" fill="none" stroke-width="2"/>'
        : '<path d="M0 20H57m-8-7 8 7-8 7" stroke="#00796a" fill="none" stroke-width="2"/>'
      if (back) {
        const source = boxes.get(edge.From.Node)
        arrow.setAttribute('preserveAspectRatio','none')
        source.append(arrow)
        arrow.classList.add('return')
      } else {
        boxes.get(edge.From.Node).after(arrow)
      }
    }
    return row
  }
  canvas.replaceChildren(flow(revision.Root))
  panel.querySelector('p').textContent = labels.join(' · ')
}

async function loadGraphs() {
  const response = await fetch('graphs.json',{cache:'no-store'})
  if (!response.ok) throw Error()
  const graphs = await response.json()
  for (const name of Object.keys(graphs)) picker.add(new Option(name,name))
  picker.onchange = () => render(graphs[picker.value])
  picker.onchange()
}
loadGraphs().catch(() => canvas.textContent = '图谱加载失败，请刷新页面。')
