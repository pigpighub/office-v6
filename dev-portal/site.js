const github = 'https://github.com/pigpighub/'
const kits = [
 ['office-contract','接口契约与数据结构','office-contract'],
 ['DebugKit','应用调试与诊断','debugkit'],
 ['AIP Boot','AIP 应用启动框架','debugkit/search?q=AIPBoot'],
 ['office-v6-sdk','应用开发工具包','office-v6-sdk'],
 ['office-v6-proto','通信协议与消息定义','office-v6-proto'],
 ['office-v6-uikit','界面组件与样式','office-v6-uikit']
]
for (const [name, description, repo] of kits) {
 const link = document.createElement('a')
 link.href = github + repo
 link.innerHTML = '<b>'+name+'</b><p>'+description+'</p>'
 document.querySelector('#cards').append(link)
}
const article = document.querySelector('article')
async function loadDocs(){
 const response = await fetch('docs.json',{cache:'no-store'})
 if (!response.ok) throw Error()
 const docs = await response.json()
 for (const [path, markdown] of Object.entries(docs)){
   const button = document.createElement('button')
   button.textContent = path === 'README.md' ? '文档总览' : path.replace(/\.md$/,'')
   button.onclick = () => {
     document.querySelector('button.active')?.classList.remove('active')
     button.classList.add('active')
     article.innerHTML = DOMPurify.sanitize(marked.parse(markdown),{USE_PROFILES:{html:true},FORBID_TAGS:['style','img','form'],FORBID_ATTR:['style','id','name']})
     for(const link of article.querySelectorAll('a[href]')){
       const target = new URL(link.getAttribute('href'),'https://docs.invalid/docs/'+path)
       if(target.origin === 'https://docs.invalid'){
         link.href = github+'office-v6/blob/main'+target.pathname+target.hash
       }
     }
   }
   document.querySelector('aside').append(button)
 }
 document.querySelector('aside button').click()
}
loadDocs().catch(()=>article.textContent='文档加载失败，请刷新页面。')
