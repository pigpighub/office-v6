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
     if(location.hash === '#doc-'+id) show()
     else location.hash = 'doc-'+id
   }
   function show() {
     document.querySelector('button.active')?.classList.remove('active')
     button.classList.add('active')
     article.innerHTML = DOMPurify.sanitize(marked.parse(markdown),{USE_PROFILES:{html:true},FORBID_TAGS:['style','img','form'],FORBID_ATTR:['style','id','name']})
     for(const link of article.querySelectorAll('a[href]')){
       const target = new URL(link.getAttribute('href'),'https://docs.invalid/docs/'+path)
       if(target.origin === 'https://docs.invalid'){
         const key = decodeURIComponent(target.pathname.slice('/docs/'.length))
         if (key.startsWith('11-') && Object.hasOwn(docs,key) && !target.hash) {
           if (path === 'README.md') link.textContent = '开发站 · OfficeOS SDK 与 AIP Boot 开发者手册 v1.8'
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
   const show = entries.get(location.hash.slice(5))
   if (location.hash.startsWith('#doc-') && show) {
     show()
     document.querySelector('#manual').scrollIntoView()
   } else entries.get('00')()
 }
 window.addEventListener('hashchange',navigate)
 navigate()
}
loadDocs().catch(()=>article.textContent='文档加载失败，请刷新页面。')
