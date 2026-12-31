'use strict'

const $ = selector => document.querySelector(selector)
const article = $('article')
const tree = $('#tree')
const toc = $('#toc')
const query = $('#query')
const results = $('#results')
const github = 'https://github.com/pigpighub/office-v6/blob/main/docs/'
const groups = [
  ['快速开始与总览', 'rocket', ['00', '04', 'root']],
  ['OfficeOS SDK 与宿主契约', 'box', ['01']],
  ['DebugKit 内核与探针', 'bug', ['02']],
  ['AIP Boot 后端流水线框架', 'flow', ['03']],
  ['AIP 前端实时框架边界', 'screen', ['06']],
  ['提示词架构与编写方法论', 'pen', ['05']]
]
const icons = {
  search: 'M21 21l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  down: 'm6 9 6 6 6-6', right: 'm9 6 6 6-6 6', external: 'M7 17 18 6M8 6h10v10',
  menu: 'M3 5h18M3 12h18M3 19h18', close: 'M5 5l14 14M19 5 5 19',
  fold: 'm7 3 5 5 5-5M4 12h16m-13 9 5-5 5 5', check: 'm4 12 5 5 11-11',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  rocket: 'M8 14C8 8 15 2 22 2c0 7-6 14-12 14zm0-4H2l5-5h5m2 11v6l5-5v-5M6 16l-4 6 6-4M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  box: 'M12 2 3 7v10l9 5 9-5V7zm0 20V12l9-5m-9 5L3 7m5-3 9 5',
  bug: 'M5 10a7 7 0 0 1 14 0v4a7 7 0 0 1-14 0zM5 10h14m-7 0v10M9 4 7 2m8 2 2-2M5 8 2 6m3 7H2m3 4-3 2M19 8l3-2m-3 7h3m-3 4 3 2',
  flow: 'M9 2h6v6H9zM2 16h6v6H2zm14 0h6v6h-6zM12 8v4m-7 4v-4h14v4',
  screen: 'M2 4h20v13H2zM8 21h8m-4-4v4', pen: 'm3 21 5-1L21 7l-4-4L4 16zm11-15 4 4',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
  file: 'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',
  up: 'M12 21V5m-7 7 7-7 7 7M4 2h16', copy: 'M8 8h12v13H8zM4 16V3h12',
  github: 'M9 22v-4c-4 1.5-4-2-6-2m12 6v-4c0-1-.3-1.6-1-2 3.5-.4 7-1.7 7-7a5 5 0 0 0-1.5-3.5A5 5 0 0 0 19 2c-2 0-3 1-4 1.5a13 13 0 0 0-6 0C8 3 7 2 5 2a5 5 0 0 0-.5 3.5A5 5 0 0 0 3 9c0 5.3 3.5 6.6 7 7-.7.4-1 1-1 2'
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.classList.add('icon')
  svg.innerHTML = '<path d="' + icons[name] + '"/>'
  return svg
}
for (const el of document.querySelectorAll('[data-icon]')) el.prepend(icon(el.dataset.icon))
function element(tag, text, className) {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  if (className) el.className = className
  return el
}
function link(title, href) {
  const a = element('a', title)
  a.href = href
  return a
}
const hash = id => '#doc-' + id
const pages = new Map()
const books = new Map()
const order = []
const index = []
let catalog, current, pinnedHeading, headings = []

function parse(markdown) {
  return DOMPurify.sanitize(marked.parse(markdown), {
    RETURN_DOM_FRAGMENT: true, USE_PROFILES: {html:true},
    FORBID_TAGS: ['style','img','form','input','button','iframe'],
    FORBID_ATTR: ['style','id','name']
  })
}
function indexBook(book) {
  const lines = book.markdown.replace(/^\uFEFF/, '').split('\n')
  book.anchors = new Map()
  let section = 0
  for (const page of book.pages) {
    page.book = book
    page.dom = parse(lines.slice(page.start, page.end).join('\n'))
    page.offset = section
    page.topics = []
    pages.set(page.id, page)
    let entry
    for (const node of page.dom.children) {
      const title = node.textContent.trim()
      if (/^H[123]$/.test(node.tagName)) {
        const suffix = node.tagName === 'H1' ? '' : '-s' + (++section)
        const href = hash(page.id) + suffix
        const slug = title.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-')
        book.anchors.set(slug, { href, suffix })
        if (node.tagName === 'H3' || (book.pages.length === 1 && node.tagName === 'H2')) {
          page.topics.push({ title, href })
        }
        entry = { title, href, book, page, body: '' }
        index.push(entry)
      } else if (entry) {
        entry.body += title.replace(/\s+/g, ' ') + ' '
      }
    }
    const alias = lines[page.start].match(/<a id="([^"]+)"/)
    if (alias) book.anchors.set(alias[1], { href: hash(page.id), suffix: '-s' + (page.offset + 1) })
  }
  if (book.pages.length > 1) pages.set(book.id, { id: book.id, title: book.title, book, offset: 0, full: true })
}

function treeBranch(parent, title, symbol) {
  const branch = element('details')
  const label = element('summary')
  if (symbol) label.append(icon(symbol))
  label.append(title, icon('down'))
  branch.append(label)
  parent.append(branch)
  return branch
}
function buildTree() {
  for (const book of books.values()) {
    if (!groups.some(([, , ids]) => ids.includes(book.id))) groups[0][2].push(book.id)
  }
  for (const [title, symbol, ids] of groups) {
    const group = treeBranch(tree, title, symbol)
    group.open = ids.includes('00')
    for (const id of ids) {
      const book = books.get(id)
      book.group = title
      const parent = id === '04' ? treeBranch(group, 'AIP Boot 实战上手教程') : group
      if (id === '04') parent.open = true
      for (const page of book.pages) {
        order.push(page)
        let name = page.title.replace(/ · /g, ' ').replace(/（.*?）$/, '')
        if (id === '04') name = name.replace('使用 agent-maker 创建 Agent', 'agent-maker 实战')
          .replace('使用 factory-v2 并行开发 Go 应用', 'factory-v2 并行开发')
        if (id === 'root') name = '文档总览与快速复现指南'
        if (book.pages.length > 1 && page === book.pages[0]) name = id === '04' ? '教程概览' : '手册概览'
        const row = element('div', '', 'item')
        const a = link(name, hash(page.id))
        a.title = page.title
        row.append(a)
        if (page.topics.length) {
          const toggle = element('button')
          toggle.setAttribute('aria-label', '展开或收起' + name)
          toggle.setAttribute('aria-expanded', 'false')
          toggle.append(icon('right'))
          const topics = element('div', '', 'topics')
          for (const topic of page.topics) topics.append(link(topic.title, topic.href))
          toggle.onclick = () => toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true')
          row.append(toggle, topics)
        }
        parent.append(row)
      }
      if (book.pages.length > 1) {
        const full = link('阅读完整单页', hash(id))
        full.className = 'full'
        full.prepend(icon('book'))
        parent.append(full)
      }
    }
  }
}
function activate(page, suffix) {
  tree.querySelectorAll('[aria-current]').forEach(a => a.removeAttribute('aria-current'))
  const row = tree.querySelector('[href="' + hash(page.id) + '"]')
  row.setAttribute('aria-current', 'page')
  for (let parent = row.parentElement; parent !== tree; parent = parent.parentElement) {
    if (parent.tagName === 'DETAILS') parent.open = true
  }
  const target = suffix && tree.querySelector('[href="' + hash(page.id) + suffix + '"]')
  if (target) {
    target.setAttribute('aria-current', 'location')
    target.parentElement.previousElementSibling.setAttribute('aria-expanded', 'true')
  }
  reveal($('#sidebar'), target || row)
}
function reveal(container, item) {
  const y = item.getBoundingClientRect().top - container.getBoundingClientRect().top
  if (y < 55 || y + item.offsetHeight > container.clientHeight) container.scrollTop += y - container.clientHeight / 2
}

function rewriteLinks(dom, page) {
  for (const a of dom.querySelectorAll('a[href]')) {
    if (a.getAttribute('href') === '#pipeline') continue
    const url = new URL(a.getAttribute('href'), github + page.book.path)
    if (!url.href.startsWith(github)) {
      a.href = url.href
      if (url.origin === location.origin && /\.tar\.gz(?:\.sha256)?$/.test(url.pathname)) a.download = ''
      continue
    }
    const key = decodeURIComponent(url.pathname.split('/main/docs/')[1])
    const book = catalog.books.find(b => b.path === key)
    if (!book) {
      a.href = url.href
      continue
    }
    const target = book.anchors.get(decodeURIComponent(url.hash.slice(1)).toLowerCase())
    a.href = page.full && page.book === book ? hash(book.id) + (target?.suffix || '')
      : target?.href || hash(book.pages[0].id)
  }
}
function codeBlock(code) {
  const pre = code.parentElement
  const language = code.className.replace(/^language-/, '') || 'text'
  const box = element('div', '', 'example')
  const bar = element('div', '', 'code-bar')
  const copy = element('button', '复制')
  copy.prepend(icon('copy'))
  copy.setAttribute('aria-live', 'polite')
  bar.append(language, copy)
  pre.before(box)
  box.append(bar, pre)
  let timer
  copy.onclick = async () => {
    clearTimeout(timer)
    let ok = true
    try {
      await navigator.clipboard.writeText(code.textContent)
    } catch {
      const selection = getSelection()
      selection.selectAllChildren(code)
      ok = document.execCommand('copy')
      if (ok) selection.removeAllRanges()
    }
    copy.replaceChildren(icon(ok ? 'check' : 'copy'), ok ? '已复制' : '请手动复制')
    timer = setTimeout(() => copy.replaceChildren(icon('copy'), '复制'), 1800)
  }
  const file = catalog.diagrams[code.textContent.trim()]
  if (language === 'mermaid' && file) {
    const figure = link('', file)
    figure.target = '_blank'
    figure.rel = 'noopener'
    figure.className = 'diagram'
    const image = element('img')
    if (catalog.sizes?.[file]) [image.width, image.height] = catalog.sizes[file]
    image.src = file
    image.alt = 'Mermaid 图表，在新标签页中查看原图'
    const details = element('details')
    image.onerror = () => { details.open = true }
    figure.append(image)
    box.before(figure, details)
    details.append(element('summary', '查看 Mermaid 源码'), box)
  }
}
function format(dom) {
  for (const table of dom.querySelectorAll('table')) {
    const wrap = element('div', '', 'table-scroll')
    wrap.tabIndex = 0
    table.before(wrap)
    wrap.append(table)
  }
  for (const quote of dom.querySelectorAll('blockquote')) {
    const text = quote.textContent.trim()
    if (/^(警告|WARNING|CAUTION|\[!WARNING\])/i.test(text)) quote.className = 'warning'
    if (/^(提示|TIP|\[!TIP\])/i.test(text)) quote.className = 'tip'
    if (/^(注意|NOTE|\[!NOTE\])/i.test(text)) quote.className = 'note'
  }
  dom.querySelectorAll('pre > code').forEach(codeBlock)
}

function renderPage(page) {
  const { book } = page
  const first = book.pages[0]
  const crumbs = $('#crumbs')
  crumbs.replaceChildren(link('开发站', hash('00')), icon('right'), link(book.group, hash(first.id)))
  if (book.group !== page.title) crumbs.append(icon('right'), element('span', page.title))
  const dom = page.full ? parse(book.markdown) : page.dom.cloneNode(true)
  rewriteLinks(dom, page)
  format(dom)
  const title = dom.querySelector('h1,h2')
  const lead = element('div', '', 'lead')
  const h1 = element('h1')
  h1.append(...title.childNodes)
  const meta = element('div', '', 'meta')
  meta.append(element('span', '手册 ' + catalog.version, 'version'), element('time', '更新日期 ' + book.updated))
  if (book.pages.length > 1) {
    const mode = link(page.full ? '按章节阅读' : '阅读完整单页',
      page.full ? hash(first.id) : hash(book.id) + (page !== first ? '-s' + (page.offset + 1) : ''))
    mode.prepend(icon('book'))
    meta.append(mode)
  }
  lead.append(h1, meta)
  title.replaceWith(lead)
  if (page.id === '00') {
    lead.classList.add('intro')
    lead.append(dom.querySelector('p'), link('5 分钟搭建第一个 AIP →', hash('04-p2')),
      $('#illustration').content.cloneNode(true))
  }
  const chapter = !page.full && page !== first
  let number = page.offset
  if (chapter) {
    h1.id = 'doc-' + page.id + '-s' + (++number)
    for (const topic of dom.querySelectorAll('h3')) {
      const h2 = element('h2')
      h2.append(...topic.childNodes)
      topic.replaceWith(h2)
    }
  }
  article.replaceChildren(dom)
  headings = [...article.querySelectorAll('h2,h3')]
  toc.replaceChildren()
  for (const heading of headings) {
    heading.id = 'doc-' + page.id + '-s' + (++number)
    const a = link(heading.textContent, '#' + heading.id)
    a.className = heading.localName
    toc.append(a)
  }
  $('#outline').hidden = false
  $('#outline-label').textContent = headings.length ? '本页大纲' : '手册目录'
  if (!headings.length) {
    for (const part of book.pages) {
      const a = link(part === first ? '手册概览' : part.title, hash(part.id))
      if (part === page) a.setAttribute('aria-current', 'page')
      toc.append(a)
    }
    toc.scrollTop = 0
    const active = toc.querySelector('[aria-current]')
    if (active) reveal(toc, active)
  }
  book.sourceURL ||= URL.createObjectURL(new Blob([book.markdown], {type:'text/plain;charset=utf-8'}))
  $('#source').href = book.sourceURL
  const pager = $('#pager')
  pager.replaceChildren()
  const previous = order[order.indexOf(page.full ? first : page) - 1]
  const next = order[order.indexOf(page.full ? book.pages.at(-1) : page) + 1]
  for (const [target, label] of [[previous, '← 上一篇'], [next, '下一篇 →']]) {
    if (!target) continue
    const a = link('', hash(target.id))
    a.append(element('small', label), element('span', target.title))
    if (target === next) a.className = 'next'
    pager.append(a)
  }
  document.title = page.title + ' | OfficeOS 开发者中心'
}

function highlight() {
  if (!headings.length || $('#reader').hidden) return
  let i = 0
  while (i + 1 < headings.length && headings[i + 1].getBoundingClientRect().top <= 115) i++
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
    const selected = headings.indexOf(pinnedHeading)
    if (selected >= 0 && pinnedHeading.getBoundingClientRect().top >= 60) i = selected
    else if (scrollY > 0) i = headings.length - 1
  }
  const active = toc.children[i]
  const previous = toc.querySelector('[aria-current]')
  if (active === previous) return
  previous?.removeAttribute('aria-current')
  active.setAttribute('aria-current','location')
  const topic = tree.querySelector('.topics [href="' + active.hash + '"]')
  tree.querySelector('.topics [aria-current]')?.removeAttribute('aria-current')
  if (topic && (pinnedHeading === headings[i] || headings[i].getBoundingClientRect().top <= 130)) {
    topic.setAttribute('aria-current','location')
  }
  reveal(toc, active)
}
function navigate() {
  drawer(false)
  closeSearch()
  $('#stations').open = false
  $('#sdk').open = false
  const graph = location.hash === '#pipeline'
  $('#pipeline').hidden = !graph
  $('#reader').hidden = graph
  $('#graph-link').setAttribute('aria-current', graph ? 'page' : 'false')
  $('#docs-link').setAttribute('aria-current', graph ? 'false' : 'page')
  if (graph) {
    $('#outline').hidden = true
    document.title = 'AIP 流水线图谱 | OfficeOS 开发者中心'
    current = null
    tree.querySelectorAll('[aria-current]').forEach(a => a.removeAttribute('aria-current'))
    showGraphs()
    scrollTo(0, 0)
    return
  }
  const match = /^#doc-(root|\d+(?:-p\d+)?)(-s\d+)?$/.exec(location.hash)
  const page = pages.get(match?.[1]) || pages.get('00')
  const changed = current !== page
  if (changed) {
    renderPage(page)
    current = page
  }
  activate(page, match?.[2])
  const target = match?.[2] && document.getElementById(location.hash.slice(1))
  pinnedHeading = target
  const behavior = changed || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  if (target && target.tagName !== 'H1') target.scrollIntoView({ behavior })
  else scrollTo({ top: 0, behavior })
  highlight()
}


let selected = -1
function closeSearch() {
  results.hidden = true
  query.setAttribute('aria-expanded', 'false')
  query.removeAttribute('aria-activedescendant')
  selected = -1
}
function markedText(text, term) {
  const fragment = document.createDocumentFragment()
  const lower = text.toLowerCase()
  let start = 0
  for (let at = lower.indexOf(term); at >= 0; at = lower.indexOf(term, start)) {
    fragment.append(text.slice(start, at), element('mark', text.slice(at, at + term.length)))
    start = at + term.length
  }
  fragment.append(text.slice(start))
  return fragment
}
function search() {
  const term = query.value.trim().toLowerCase()
  closeSearch()
  if (!term || !catalog) return
  const hits = []
  for (const entry of index) {
    const at = entry.body.toLowerCase().indexOf(term)
    const score = entry.title.toLowerCase().includes(term) ? 0 : at >= 0 ? 1 : -1
    if (score >= 0) hits.push({ entry, score, at })
  }
  const items = document.createDocumentFragment()
  hits.sort((a, b) => a.score - b.score).forEach(({ entry, at }, i) => {
    const { book, page, title, body, href } = entry
    const a = link('', href)
    a.id = 'result-' + i
    a.setAttribute('role', 'option')
    const path = element('small')
    path.append(markedText(book.title + (title !== page.title && book.title !== page.title ? ' / ' + page.title : ''), term))
    const heading = element('b')
    heading.append(markedText(title, term))
    const snippet = element('span')
    const start = Math.max(0, at - 33)
    const end = start + Math.max(96, term.length + 60)
    snippet.append(markedText((start ? '…' : '') + body.slice(start, end) + (body.length > end ? '…' : ''), term))
    a.append(path, heading, snippet)
    items.append(a)
  })
  if (!hits.length) items.append(element('p', '没有找到相关文档，请尝试其他关键词。'))
  results.replaceChildren(items)
  results.hidden = false
  results.scrollTop = 0
  query.setAttribute('aria-expanded', 'true')
}
query.oninput = query.onfocus = search
query.onkeydown = event => {
  const count = results.querySelectorAll('a').length
  if (results.hidden || !count) return
  if (event.key === 'Enter' && !event.isComposing) {
    results.children[Math.max(0, selected)].click()
    query.blur()
  }
  if (!['ArrowUp','ArrowDown'].includes(event.key)) return
  event.preventDefault()
  results.children[selected]?.removeAttribute('aria-selected')
  selected = event.key === 'ArrowDown' ? (selected + 1) % count : (selected <= 0 ? count : selected) - 1
  const item = results.children[selected]
  item.setAttribute('aria-selected','true')
  query.setAttribute('aria-activedescendant', item.id)
  item.scrollIntoView({block:'nearest'})
}
function drawer(open) {
  document.body.classList.toggle('drawer', open)
  $('#menu').setAttribute('aria-expanded', String(open))
  $('#shade').hidden = !open
}
$('#menu').onclick = () => drawer(!document.body.classList.contains('drawer'))
$('#shade').onclick = $('#close').onclick = () => drawer(false)
$('#fold').onclick = () => {
  const expand = !tree.querySelector('details[open]')
  for (const branch of tree.querySelectorAll('details')) branch.open = expand
  for (const toggle of tree.querySelectorAll('button')) toggle.setAttribute('aria-expanded','false')
}
tree.addEventListener('toggle', () => {
  const hint = tree.querySelector('details[open]') ? '全部收起' : '全部展开'
  $('#fold').title = hint
  $('#fold').setAttribute('aria-label', hint)
}, true)
$('#top').onclick = () => scrollTo({top: 0, behavior: 'smooth'})
document.addEventListener('keydown', event => {
  if ((event.key === '/' && event.target !== query) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) {
    event.preventDefault()
    drawer(false)
    $('#stations').open = false
    $('#sdk').open = false
    query.focus()
    query.select()
  }
  if (event.key === 'Escape') {
    closeSearch()
    query.blur()
    drawer(false)
    $('#stations').open = false
    $('#sdk').open = false
  }
})
document.addEventListener('click', event => {
  if (!event.target.closest('#search')) closeSearch()
  if (!event.target.closest('#sdk') || event.target.closest('#sdk a')) $('#sdk').open = false
  if (!event.target.closest('#stations')) $('#stations').open = false
  const a = event.target.closest('a[href^="#"]')
  if (!a || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  if (a.hash !== location.hash) history.pushState(null, '', a.hash)
  if (current || pages.size) navigate()
})
window.addEventListener('scroll', highlight, {passive: true})
for (const event of ['wheel', 'touchmove', 'pointerdown', 'keydown']) {
  window.addEventListener(event, () => { pinnedHeading = null }, {passive: true})
}
window.addEventListener('resize', () => {
  if (innerWidth > 820) drawer(false)
  highlight()
})
async function start() {
  const response = await fetch('docs.json')
  if (!response.ok) throw Error(response.status)
  catalog = await response.json()
  for (const book of catalog.books) {
    books.set(book.id, book)
    indexBook(book)
  }
  buildTree()
  history.scrollRestoration = 'manual'
  window.addEventListener('hashchange', navigate)
  navigate()
  if (document.activeElement === query) search()
}
start().catch(error => {
  console.error(error)
  article.textContent = '文档加载失败，请刷新页面。'
})
