'use strict'

const $ = selector => document.querySelector(selector)
const input = $('input')
const library = $('#library')
const reader = $('#reader')
let documents, categories, current, matches
let filter = -1, size = 19, raw = false, savedScroll = 0

function element(tag, text) {
  const node = document.createElement(tag)
  if (text !== undefined) node.textContent = text
  return node
}

function highlight(root, query) {
  if (!query) return
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes = []
  while (walker.nextNode()) nodes.push(walker.currentNode)
  const pattern = new RegExp(query.replace(/[.*+?^$()|[\]\\]/g, '\\$&'), 'giu')
  for (const node of nodes) {
    const parts = []
    let start = 0
    for (const hit of node.data.matchAll(pattern)) {
      parts.push(node.data.slice(start, hit.index), element('mark', hit[0]))
      start = hit.index + hit[0].length
    }
    if (parts.length) node.replaceWith(...parts, node.data.slice(start))
  }
}

function select(index) {
  filter = index
  if (location.hash) history.replaceState(null, '', location.pathname)
  list()
  scrollTo(0, 0)
}

function link(doc, query) {
  const a = element('a')
  a.href = '#' + doc.id
  const name = element('span', doc.title)
  a.append(name, element('small', doc.words.toLocaleString('zh-CN') + ' 字'))
  if (query) {
    const at = doc.body.toLowerCase().indexOf(query.toLowerCase())
    const snippet = at < 0 ? doc.source :
      (at > 30 ? '…' : '') + doc.body.slice(Math.max(0, at - 30), at + query.length + 60)
    a.append(element('p', snippet))
    highlight(a, query)
  }
  return a
}

function list() {
  current = null
  reader.hidden = true
  library.hidden = false
  document.title = '成果索引 · OfficeOS'
  const query = input.value.trim()
  const key = query.toLowerCase()
  const visible = documents.filter(d => !key || d.search.includes(key))
  matches = visible.filter(d => filter < 0 || d.category === filter)
  $('#status').textContent = matches.length ? (key ? '找到 ' + matches.length + ' 篇成果' : '') : '未找到匹配的成果'
  const overview = !key && filter < 0
  library.classList.toggle('overview', overview)
  library.replaceChildren()
  $('#filters').querySelectorAll('button').forEach((button, i) => {
    const index = i - 1
    button.setAttribute('aria-pressed', index === filter)
    const group = index < 0 ? visible : visible.filter(d => d.category === index)
    button.lastChild.textContent = group.length
    if (index < 0 || !group.length || (filter >= 0 && index !== filter)) return
    const card = element('section')
    card.className = 'group g' + index
    const head = element('div')
    head.className = 'heading'
    head.append(element('h2', categories[index]))
    const art = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    const use = document.createElementNS(art.namespaceURI, 'use')
    use.setAttribute('href', '#art' + index)
    art.setAttribute('aria-hidden', 'true')
    art.append(use)
    head.append(art)
    card.append(head)
    // Keep the collection and newest chapter together on the overview.
    const preview = index === 0 ? [group[0], ...group.filter(d => d.source.endsWith('-final.md')).reverse()
      .filter(d => d.source.includes('/连载双章实测/'))] : group
    for (const doc of overview ? preview.slice(0, 3) : group) card.append(link(doc, query))
    if (overview) {
      const more = element('button', '查看全部 ' + group.length + ' 篇 →')
      more.onclick = () => select(index)
      card.append(more)
    }
    library.append(card)
  })
}

function render() {
  const article = $('article')
  const query = input.value.trim()
  article.className = current.category === 0 && !current.title.endsWith('复盘') ? 'novel' : ''
  if (raw) {
    article.replaceChildren(element('pre', current.body))
  } else {
    const fragment = DOMPurify.sanitize(marked.parse(current.body), {
      RETURN_DOM_FRAGMENT: true,
      ALLOWED_TAGS: ['h1','h2','h3','h4','h5','h6','p','ul','ol','li','blockquote','pre','code',
        'strong','em','del','hr','br','table','thead','tbody','tr','th','td','b','i','s'],
      ALLOWED_ATTR: ['start'], ALLOW_DATA_ATTR: false
    })
    const heading = fragment.firstElementChild
    if (heading?.matches('h1') && current.title.includes(heading.textContent)) heading.remove()
    article.replaceChildren(fragment)
  }
  highlight(article, query)
  if (!raw && query && !article.querySelector('mark') &&
      current.body.toLowerCase().includes(query.toLowerCase()) && !$('.paper h2 mark')) {
    raw = true
    return render()
  }
  $('#raw').textContent = raw ? '阅读模式' : '查看原文'
  $('#raw').setAttribute('aria-pressed', raw)
  const toc = $('#toc')
  toc.replaceChildren()
  for (const h of article.querySelectorAll('h1,h2,h3')) {
    const jump = element('button', h.textContent)
    jump.onclick = () => h.scrollIntoView()
    toc.append(jump)
  }
  if (!toc.childElementCount) {
    for (const d of matches.filter(d => d.category === current.category)) {
      const a = element('a', d.title)
      a.href = '#' + d.id
      if (current === d) a.setAttribute('aria-current', 'page')
      toc.append(a)
    }
  }
  $('details').open = innerWidth > 820
  $('.paper h2').focus({preventScroll: true})
  const hit = article.querySelector('mark') || $('.paper mark')
  if (hit) hit.scrollIntoView({block: 'center'})
  else scrollTo(0, 0)
}

function route() {
  const doc = documents.find(d => d.id === location.hash.slice(1))
  if (!doc) {
    list()
    scrollTo(0, savedScroll)
    return
  }
  if (!current) savedScroll = scrollY
  if (!matches.includes(doc)) {
    input.value = ''
    filter = -1
    list()
  }
  current = doc
  document.title = doc.title + ' · 成果索引'
  raw = false
  library.hidden = true
  reader.hidden = false
  $('#status').textContent = ''
  $('#meta').textContent = categories[doc.category] + '　/　' + doc.words.toLocaleString('zh-CN') + ' 字'
  $('.paper h2').textContent = doc.title
  highlight($('.paper h2'), input.value.trim())
  const index = matches.indexOf(doc)
  $('#prev').disabled = index === 0
  $('#next').disabled = index === matches.length - 1
  render()
}

function resize(delta) {
  size = Math.min(26, Math.max(15, size + delta))
  $('article').style.fontSize = size + 'px'
}

async function loadCatalog() {
  for (const timeout of [10000, 30000]) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeout)
    try {
      const response = await fetch('/api/v1/production/results', {
        cache: 'no-store', signal: controller.signal
      })
      if (response.status === 401) return location.replace('/')
      if (!response.ok) throw Error()
      return await response.json()
    } catch (error) {
      if (!controller.signal.aborted && !(error instanceof TypeError)) throw error
      $('#status').textContent = '连接超时，正在重新读取成果…'
    } finally {
      clearTimeout(timer)
    }
  }
  throw Error()
}

async function start() {
  const data = await loadCatalog()
  if (!data) return
  documents = data.documents
  categories = data.categories
  for (const d of documents) d.search = [d.title, d.source, d.body].join('\n').toLowerCase()
  $('#total').textContent = '共 ' + documents.length + ' 篇'
  const labels = ['全部', ...categories]
  labels.forEach((title, i) => {
    const button = element('button', title)
    button.append(element('span'))
    button.onclick = () => select(i - 1)
    $('#filters').append(button)
  })
  input.disabled = false
  input.oninput = () => select(filter)
  document.onkeydown = event => {
    if (event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return
    if (event.key === '/' && event.target !== input) {
      event.preventDefault()
      input.focus()
      input.select()
    } else if (event.key === 'Enter' && event.target === input && matches.length) {
      input.blur()
      location.hash = matches[0].id
      if (current === matches[0]) render()
    } else if (event.key === 'Escape' && current && event.target !== input) {
      location.hash = ''
    }
  }
  $('#back').onclick = () => { location.hash = '' }
  $('#raw').onclick = () => { raw = !raw; render() }
  $('#prev').onclick = () => { location.hash = matches[matches.indexOf(current) - 1].id }
  $('#next').onclick = () => { location.hash = matches[matches.indexOf(current) + 1].id }
  $('#up').onclick = () => scrollTo(0, 0)
  $('#smaller').onclick = () => resize(-1)
  $('#larger').onclick = () => resize(1)
  history.scrollRestoration = 'manual'
  window.onhashchange = route
  matches = documents
  route()
}

start().catch(() => { $('#status').textContent = '无法读取成果索引，请刷新页面重试。' })
