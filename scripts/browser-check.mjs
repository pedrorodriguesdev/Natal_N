import { spawn } from 'node:child_process'
import { mkdir, writeFile, mkdtemp } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'
import { resolve } from 'node:path'

const chrome = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
await mkdir('work', {recursive:true})
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js',...(process.argv.includes('--dev') ? [] : ['preview']),'--host','127.0.0.1','--port','4175','--strictPort'], {stdio:['ignore','pipe','pipe']})
let serverLog=''
server.stdout.on('data',d => { serverLog+=d.toString() })
server.stderr.on('data',d => { serverLog+=d.toString() })
server.on('exit',code => { if(code) console.error('Vite exited:',code,serverLog) })
const profile = await mkdtemp(resolve('work/chrome-profile-'))
const browser = spawn(chrome, ['--headless=new','--disable-gpu-sandbox',...(process.argv.includes('--no-webgl')?['--disable-webgl']:['--enable-unsafe-swiftshader']),'--no-proxy-server','--remote-debugging-port=19327','--user-data-dir='+profile,'--no-first-run','about:blank'], {stdio:'ignore'})
let ws
async function waitFor(url) {
  for (let i=0;i<80;i++) {
    try { const r=await fetch(url); if(r.ok) return r } catch {}
    await delay(250)
  }
  throw new Error('Timed out: '+url)
}
try {
  await waitFor('http://127.0.0.1:4175')
  const tabs=await (await waitFor('http://127.0.0.1:19327/json/list')).json()
  ws=new WebSocket(tabs.find(t => t.type==='page').webSocketDebuggerUrl)
  await new Promise((ok,no) => { ws.onopen=ok; ws.onerror=no })
  let id=0
  const pending=new Map(), errors=[]
  ws.onmessage=event => {
    const m=JSON.parse(event.data)
    if(m.id) { const p=pending.get(m.id); pending.delete(m.id); m.error ? p?.reject(m.error) : p?.resolve(m.result) }
    else if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))
    else if(m.method==='Network.loadingFailed') errors.push(m.params.errorText)
  }
  const send=(method,params={}) => new Promise((resolve,reject) => {
    const n=++id; pending.set(n,{resolve,reject}); ws.send(JSON.stringify({id:n,method,params}))
  })
  const evaluate=async expression => {
    const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
    if(r.exceptionDetails) throw new Error(r.exceptionDetails.text)
    return r.result.value
  }
  const click=async text => {
    const found=await evaluate('(() => { const b=[...document.querySelectorAll("button")].find(b=>b.textContent.trim().includes('+JSON.stringify(text)+')); if(!b)return false; b.click(); return true })()')
    if(!found) throw new Error('Button missing: '+text)
    await delay(300)
  }
  const tapSelector=async selector=>{
    const point=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect();return r&&{x:r.left+r.width/2,y:r.top+r.height/2}})()`)
    if(!point) throw new Error('Touch target missing: '+selector)
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...point,id:0}]})
    await delay(80)
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await delay(450)
  }
  const shot=async name => {
    const r=await send('Page.captureScreenshot',{format:'png'})
    await writeFile('work/'+name+'.png',Buffer.from(r.data,'base64'))
  }
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable')
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false})
  const navigation=await send('Page.navigate',{url:'http://127.0.0.1:4175'})
  console.log('Navigation',navigation)
  for(let i=0;i<120;i++) {
    if(await evaluate('!!document.querySelector(".enter-button")')) break
    await delay(250)
  }
  if(await evaluate('document.title')!=='Nosso mundo Particular') throw new Error('Site title mismatch')
  await delay(1800)
  await shot('desktop-intro')
  if(!await evaluate('!!document.querySelector("canvas,.fallback-scene")')) throw new Error('Village rendering missing: '+JSON.stringify({errors,serverLog,html:await evaluate('document.documentElement.outerHTML.slice(0,1800)'),ready:await evaluate('document.readyState'),url:await evaluate('location.href')}))
  await click('ENTRAR NO MEU MUNDO')
  await delay(1800); await shot('desktop-explore')
  await click('Mapa')
  await click('Pip, seu guia')
  await click('Conversar mais')
  await click('Fechar').catch(async () => { await evaluate('document.querySelector(".close").click()'); await delay(200) })
  await click('Mapa');await click('Ana Júlia')
  let anaPortraitLoaded=false
  for(let i=0;i<40&&!anaPortraitLoaded;i++) { anaPortraitLoaded=await evaluate('(()=>{const i=document.querySelector(".profile-ana img");return !!i&&i.complete&&i.naturalWidth>0})()');if(!anaPortraitLoaded)await delay(125) }
  if(!anaPortraitLoaded) throw new Error('Ana portrait failed to load')
  await shot('desktop-ana-profile')
  await evaluate('document.querySelector(".close").click()');await delay(200)
  await click('Mapa');await click('Pedro Rodrigues')
  let pedroPortraitLoaded=false
  for(let i=0;i<40&&!pedroPortraitLoaded;i++) { pedroPortraitLoaded=await evaluate('(()=>{const i=document.querySelector(".profile-pedro img");return !!i&&i.complete&&i.naturalWidth>0})()');if(!pedroPortraitLoaded)await delay(125) }
  if(!pedroPortraitLoaded) throw new Error('Pedro portrait failed to load')
  await evaluate('document.querySelector(".close").click()');await delay(200)
  for(const place of ['Casa da Ana Júlia','Nossa futura casa','Casa do Pedro','Um buquê para você','Um combinado entre nós','O presente mais importante','Árvore de Natal']) {
    await click('Mapa'); await click(place)
    if(place==='Nossa futura casa') {
      if(!await evaluate('document.body.innerText.includes("UM SONHO A DOIS")&&document.body.innerText.includes("assistir filmes")')) throw new Error('Future home story missing')
      await shot('desktop-future-home')
    }
    if(place==='Um buquê para você'||place==='Um combinado entre nós'||place==='O presente mais importante') {
      await click('Abrir este presente')
      if(place==='Um buquê para você') { await delay(300); await shot('desktop-bouquet') }
    }
    if(place==='Árvore de Natal') { await evaluate('document.querySelector(".swatches button").click()'); await delay(200) }
    await evaluate('document.querySelector(".close").click()'); await delay(250)
  }
  const progress=await evaluate('localStorage.getItem("wonderland-progress-v1")')
  await click('Mapa'); await click('Presente especial'); await click('Abrir presente'); await delay(2100)
  if(!await evaluate('document.body.innerText.includes("Feliz Natal!")')) throw new Error('Final message missing')
  await click('Voltar à vila')
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,configuration:'mobile'})
  await send('Page.navigate',{url:'http://127.0.0.1:4175'})
  await delay(2500); await shot('mobile-intro')
  await click('ENTRAR NO MEU MUNDO'); await delay(1800); await shot('mobile-explore')
  if(process.argv.includes('--no-webgl')) await tapSelector('.fallback-scene [aria-label="Ana Júlia"]')
  else {
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:72,y:488,id:0}]})
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await delay(600)
  }
  if(!await evaluate('!!document.querySelector(".profile-ana")')) throw new Error('Touch tap on Ana did not open her profile')
  await evaluate('document.querySelector(".close").click()'); await delay(250)
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:140,y:420,id:0},{x:250,y:420,id:1}]})
  await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:128,y:420,id:0},{x:262,y:420,id:1}]})
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await delay(500)
  await tapSelector('.dock-actions button:nth-child(2)')
  if(!await evaluate('document.body.innerText.includes("Mapa da vila")')) throw new Error('Touch tap on mobile map button did not open the map')
  await evaluate('document.querySelector(".close").click()'); await delay(180)
  await click('Mapa'); await click('Nossa futura casa'); await delay(350); await shot('mobile-future-home')
  if(!await evaluate('document.body.innerText.includes("UM SONHO A DOIS")')) throw new Error('Mobile future home dialog missing')
  await evaluate('document.querySelector(".close").click()'); await delay(250)
  const mobileOverflow=await evaluate('document.documentElement.scrollWidth>innerWidth')
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:780,deviceScaleFactor:1,mobile:true})
  await send('Page.navigate',{url:'http://127.0.0.1:4175'}); await delay(2000); await shot('mobile-320-intro')
  const narrowOverflow=await evaluate('document.documentElement.scrollWidth>innerWidth')
  console.log(JSON.stringify({progress,errors,mobileOverflow,narrowOverflow},null,2))
  if(errors.length||mobileOverflow||narrowOverflow) process.exitCode=1
} finally {
  ws?.close(); browser.kill(); server.kill()
}
