addEventListener('fetch', event => event.respondWith(serve(event.request)))
async function serve(request) {
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405})
  const path = new URL(request.url).pathname
  if (!/^\/[a-zA-Z0-9_.-]*$/.test(path) || path.includes('..')) return new Response(null,{status:404})
  return fetch('https://www.cnalzsy.top/officeos/dev/' + (path.slice(1) || 'index.html'), {method:request.method,redirect:'manual'})
}
