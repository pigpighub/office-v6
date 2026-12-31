const github = 'https://github.com/pigpighub/'
const kits = [
 ['office-contract','接口契约与数据结构','office-contract'],
 ['DebugKit','图调度、断点与事件','debugkit'],
 ['AIP Boot','后端流水线与工位执行器','debugkit/tree/feat/aipboot/aipboot'],
 ['office-v6-sdk','HTTP 应用接入示例（手册）','#doc-01'],
 ['office-v6-proto','宿主服务（主仓）','office-v6/tree/main/gateway'],
 ['office-v6-uikit','界面组件与样式（主仓）','office-v6/tree/main/uikit']
]
for (const [name, description, repo] of kits) {
 const link = document.createElement('a')
 link.href = repo.startsWith('#') ? repo : github + repo
 link.innerHTML = '<b>'+name+'</b><p>'+description+'</p>'
 document.querySelector('#cards').append(link)
}
const article = document.querySelector('article')
const toc = document.querySelector('#toc')
const manual = document.querySelector('#manual')
let currentDoc
let headings = []
let links = []

function updateSection() {
 if (!headings.length) return
 let index = 0
 while (index + 1 < headings.length && headings[index + 1].getBoundingClientRect().top <= 32) index++
 if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1) index = headings.length - 1
 const active = links[index]
 const previous = toc.querySelector('[aria-current]')
 if (active === previous) return
 previous?.removeAttribute('aria-current')
 active.setAttribute('aria-current','location')
 const offset = active.getBoundingClientRect().top - toc.getBoundingClientRect().top
 if (offset < 0 || offset + active.offsetHeight > toc.clientHeight)
   toc.scrollTop += offset - toc.clientHeight / 2
}
window.addEventListener('scroll',updateSection,{passive:true})
window.addEventListener('resize',updateSection)

function prepareReader(id) {
 headings = Array.from(article.querySelectorAll('h2,h3'))
 toc.replaceChildren()
 toc.hidden = !headings.length
 toc.scrollTop = 0
 links = headings.map((heading,index) => {
   heading.id = 'doc-' + id + '-s' + (index + 1)
   const link = document.createElement('a')
   link.href = '#' + heading.id
   link.textContent = heading.textContent
   link.className = heading.localName
   toc.append(link)
   return link
 })
 for (const table of article.querySelectorAll('table')) {
   const wrap = document.createElement('div')
   wrap.className = 'table-scroll'
   table.before(wrap)
   wrap.append(table)
 }
 for (const quote of article.querySelectorAll('blockquote')) {
   if (/^(警告|注意事项|WARNING|CAUTION|\[!WARNING\])/i.test(quote.textContent.trim()))
     quote.classList.add('warning')
 }
 for (const code of article.querySelectorAll('pre > code')) {
   const pre = code.parentElement
   const wrap = document.createElement('div')
   wrap.className = 'example'
   const copy = document.createElement('button')
   copy.textContent = '复制'
   pre.before(wrap)
   wrap.append(copy,pre)
   let reset
   copy.onclick = async () => {
     clearTimeout(reset)
     try {
       await navigator.clipboard.writeText(code.textContent)
       copy.textContent = '已复制'
     } catch {
       const range = document.createRange()
       range.selectNodeContents(code)
       window.getSelection().removeAllRanges()
       window.getSelection().addRange(range)
       copy.textContent = document.execCommand('copy') ? '已复制' : '请手动复制'
     }
     reset = setTimeout(() => copy.textContent = '复制',1800)
   }
 }
}

async function loadDocs(){
 const response = await fetch('docs.json',{cache:'no-store'})
 if (!response.ok) throw Error()
 const docs = await response.json()
 const entries = new Map()
 for (const [path, markdown] of Object.entries(docs)){
   const button = document.createElement('button')
   button.textContent = path === 'README.md' ? '文档总览' : path.replace(/\.md$/,'')
   const id = path === 'README.md' ? 'root' : path.split('/').pop().slice(0,2)
   button.onclick = () => {
     if(location.hash === '#doc-'+id) navigate()
     else location.hash = 'doc-'+id
   }
   function show() {
     document.querySelector('button.active')?.classList.remove('active')
     button.classList.add('active')
     article.innerHTML = DOMPurify.sanitize(marked.parse(markdown),{USE_PROFILES:{html:true},FORBID_TAGS:['style','img','form'],FORBID_ATTR:['style','id','name']})
     prepareReader(id)
     for(const link of article.querySelectorAll('a[href]')){
       const target = new URL(link.getAttribute('href'),'https://docs.invalid/docs/'+path)
       if(target.origin === 'https://docs.invalid'){
         const key = decodeURIComponent(target.pathname.slice('/docs/'.length))
         if (key.startsWith('11-') && Object.hasOwn(docs,key) && !target.hash) {
           if (path === 'README.md') link.textContent = '开发站 · OfficeOS SDK 与 AIP Boot 开发者手册 v1.9'
           link.href = '#doc-'+key.split('/').pop().slice(0,2)
           continue
         }
         link.href = github+'office-v6/blob/main'+target.pathname+target.hash
       }
     }
   }
   entries.set(id,show)
   document.querySelector('aside').append(button)
 }
 function navigate(){
   const match = /^#doc-(root|[0-9]{2})(?:-s([0-9]+))?$/.exec(location.hash)
   const id = entries.has(match?.[1]) ? match[1] : '00'
   if (currentDoc !== id) {
     entries.get(id)()
     currentDoc = id
   }
   if (match) (headings[Number(match[2])-1] || manual).scrollIntoView()
   updateSection()
 }
 window.addEventListener('hashchange',navigate)
 navigate()
}
loadDocs().catch(()=>article.textContent='文档加载失败，请刷新页面。')
