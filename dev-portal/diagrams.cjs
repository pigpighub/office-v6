// Only new Mermaid sources need Node, mermaid@11.17.2, playwright-core and Chrome.
// Commit the resulting SVGs so normal syncs need only Python, git and OpenSSH.
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright-core')

async function render() {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'))
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const page = await browser.newPage()
    const library = path.join(path.dirname(require.resolve('mermaid')), 'mermaid.min.js')
    await page.addScriptTag({ path: library })
    await page.evaluate(() => mermaid.initialize({
      startOnLoad: false, securityLevel: 'strict', deterministicIds: true,
      htmlLabels: false, theme: 'base',
      themeVariables: {
        fontFamily: 'Arial, Microsoft YaHei, sans-serif', primaryColor: '#edf4ff',
        primaryBorderColor: '#5386eb', primaryTextColor: '#172c52',
        lineColor: '#627da5', edgeLabelBackground: '#ffffff'
      }
    }))
    for (const [source, name] of Object.entries(input)) {
      const svg = await page.evaluate(async source => {
        const { svg } = await mermaid.render('diagram', source)
        const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement
        if (root.localName !== 'svg') throw Error(root.textContent)
        const [, , width, height] = root.getAttribute('viewBox').split(' ')
        root.removeAttribute('style')
        root.setAttribute('width', width)
        root.setAttribute('height', height)
        return new XMLSerializer().serializeToString(root)
      }, source)
      fs.writeFileSync(name, svg)
    }
  } finally {
    await browser.close()
  }
}
render().catch(error => { console.error(error); process.exitCode = 1 })
