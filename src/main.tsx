import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, Compass, Gift, HelpCircle, Home, Map, RotateCcw, Sparkles, Star, Sun, TrainFront, TreePine, X } from 'lucide-react'
import type { Place } from './Scene'
import { discoveries, guideLines, wonderland, type Discovery } from './config'
import { holiday } from './data/holiday'
import './style.css'

const storageKey = 'wonderland-progress-v1'
const VillageScene = React.lazy(() => import('./Scene').then(m => ({default:m.VillageScene})))
const CabinInterior = React.lazy(() => import('./Scene').then(m => ({default:m.CabinInterior})))
const FinalGift = React.lazy(() => import('./Scene').then(m => ({default:m.FinalGift})))
const GiftReveal = React.lazy(() => import('./Scene').then(m => ({default:m.GiftReveal})))
class SceneBoundary extends React.Component<{children: React.ReactNode; fallback: React.ReactNode}, {failed:boolean}> {
  state={failed:false}
  static getDerivedStateFromError() { return {failed:true} }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}
const icons: Record<Place,typeof Star> = { guide: Sun, ana: Sparkles, pedro: Compass, gift: Gift, bouquet: Gift, ring: Star, heart: Star, workshop: Gift, house: Home, future: Home, station: TrainFront, tree: TreePine, final: Star }
const names: Record<Place,string> = {
  guide:'Pip, seu guia',ana:'Ana Júlia',pedro:'Pedro Rodrigues',gift:'Presentes da praça',
  bouquet:'Buquê para a Ana',ring:'Uma brincadeira carinhosa',heart:'O meu coração',
  workshop:'Casa da Ana Júlia',house:'Nossa futura casa',future:'Nossa futura casa',
  station:'Casa do Pedro',tree:'Árvore de Natal',final:'Presente especial',
}
function readDecoration(): string {
  try {
    const saved=localStorage.getItem('wonderland-color-v1')
    return wonderland.colors.find(c => c===saved) || wonderland.colors[0]
  } catch { return wonderland.colors[0] }
}
function readOrnaments(): string[] {
  try {
    const saved: unknown=JSON.parse(localStorage.getItem('wonderland-ornaments-v1') || '[]')
    return Array.isArray(saved) ? saved.filter((c): c is string => wonderland.colors.some(v => v===c)).slice(0,8) : []
  } catch { return [] }
}
function readProgress(): Discovery[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return Array.isArray(data) ? discoveries.filter(d => data.includes(d.id)).map(d => d.id) : []
  } catch { return [] }
}
function readOpenedGifts(): string[] {
  try { const v: unknown=JSON.parse(localStorage.getItem('wonderland-opened-gifts-v1')||'[]');return Array.isArray(v)?v.filter(x=>holiday.presents.some(p=>p.id===x)):[] }
  catch { return [] }
}
function HolidayFallback({onSelect}:{onSelect:(p:Place)=>void}) {
  const spots:{id:Place;x:number;y:number}[]=[
    {id:'workshop',x:20,y:47},{id:'station',x:48,y:36},{id:'future',x:80,y:45},
    {id:'tree',x:53,y:48},{id:'ana',x:34,y:65},{id:'pedro',x:72,y:64},
    {id:'bouquet',x:45,y:69},{id:'ring',x:53,y:70},{id:'heart',x:61,y:68},
  ]
  return <svg className="fallback-scene" viewBox="0 0 900 600" role="group" aria-label="Vila de Natal brasileira ilustrada">
    <defs>
      <linearGradient id="fallback-sky" x2="0" y2="1"><stop stopColor="#29394b"/><stop offset=".7" stopColor="#efab75"/><stop offset="1" stopColor="#d8ae78"/></linearGradient>
      <linearGradient id="fallback-ground" x2="0" y2="1"><stop stopColor="#79935f"/><stop offset="1" stopColor="#405746"/></linearGradient>
      <radialGradient id="fallback-sun"><stop stopColor="#f8ce90"/><stop offset="1" stopColor="#f3ad71" stopOpacity="0"/></radialGradient>
    </defs>
    <rect width="900" height="600" fill="url(#fallback-sky)"/>
    <circle cx="740" cy="140" r="135" fill="url(#fallback-sun)"/><circle cx="740" cy="140" r="42" fill="#f3cf8c" opacity=".86"/>
    <path d="M0 370 Q150 277 307 357 T610 343 Q770 273 900 337 V600 H0Z" fill="#50694c"/>
    <path d="M0 400 Q200 316 380 386 T680 370 Q800 330 900 369 V600 H0Z" fill="url(#fallback-ground)"/>
    <path d="M0 444Q160 401 305 438T590 437T900 424V600H0Z" fill="#c6ab82"/>
    <path d="M80 600Q195 475 440 448M820 600Q735 485 560 449M435 600L466 438" fill="none" stroke="#a38a69" strokeWidth="34" opacity=".84"/>
    {[[-35,405],[30,384],[112,370],[836,385],[898,404],[298,345],[560,342],[680,347]].map(([x,y],i)=>
      <g key={i} transform={`translate(${x} ${y}) scale(${i%2?.7:.9})`}>
        <path d="M0 60V-90" stroke="#76503d" strokeWidth="9"/>
        {[0,1,2,3].map(j=><path key={j} d={`M0 ${-38-j*18}Q${-95-j*9} ${-80-j*4} -80 ${-142-j*5}M0 ${-38-j*18}Q${95+j*9} ${-80-j*4} 80 ${-142-j*5}`} fill="none" stroke={i%3?'#416c48':'#397251'} strokeWidth="12" strokeLinecap="round"/>)}
        <path d="M-22 -12Q0 -32 24 -12" fill="none" stroke="#8d603b" strokeWidth="9"/>
        <circle cx="-16" cy="-24" r="5" fill="#e3bd6e"/><circle cx="15" cy="-27" r="5" fill="#db917b"/>
      </g>)}
    {[[105,350,'#a45341'],[740,340,'#31644a'],[397,295,'#c26d49']].map(([x,y,c],i)=>
      <g key={i} transform={`translate(${x} ${y})`}>
        <rect x="-60" y="-43" width="120" height="78" rx="5" fill={String(c)}/>
        <path d="M-73 -37L0 -93 73 -37Z" fill={['#b55739','#bc6941','#a5543a'][i]}/>
        <path d="M-60 -41Q0 -90 60 -41" fill="none" stroke="#e3b379" strokeWidth="7"/>
        <rect x="-12" y="-1" width="26" height="36" rx="10" fill="#49352d"/>
        <rect x="24" y="-20" width="19" height="20" rx="3" fill="#f4c785"/>
      </g>)}
    {[0,1,2].map(i=><g key={i} transform={`translate(${455+i*27} 354)`}>
      <path d="M0 15V-125" stroke="#76543a" strokeWidth="8"/>
      {[0,1,2,3].map(j=><path key={j} d={`M0 ${-35-j*21} Q ${-55-j*9} ${-40-j*15} ${-55-j*12} ${-89-j*20}`} stroke="#326b4c" strokeWidth="16" fill="none" strokeLinecap="round"/>)}
      <circle cx="0" cy="-135" r="8" fill="#e8c477"/>
    </g>)}
    <g transform="translate(475 219)"><path d="M0 -17L-13 2 13 2ZM0 3L-19 31 19 31ZM0 29L-26 62 26 62Z" fill="#24714d"/><path d="M-4 59H4V72H-4Z" fill="#78523a"/><circle cx="0" cy="-22" r="7" fill="#ffd28a"/></g>
    {spots.map(s=><g key={s.id} transform={`translate(${s.x*9} ${s.y*6})`} tabIndex={0} role="button" aria-label={names[s.id]} onClick={()=>onSelect(s.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(s.id)}}} style={{cursor:'pointer'}}>
      <circle r="27" fill="#f2d393" opacity=".001"/>
      {(s.id==='ana'||s.id==='pedro')&&<g transform={s.id==='ana'?'scale(.92 1)':'scale(1 1)'}>
        <ellipse cy="13" rx="17" ry="6" fill="#4a4939" opacity=".25"/>
        <path d="M-12 10Q-15-2-10-6H10Q15-1 12 10Z" fill={s.id==='ana'?'#ac5260':'#263d49'}/>
        <circle cy="-17" r="12" fill="#efd0b1"/>
        <path d={s.id==='ana'?'M-12-16Q-14-34 0-30Q15-31 12-15L13 8Q7 12 8-7L-8-7Q-8 9-13 7Z':'M-12-19Q-14-33-3-30Q8-37 14-22L9-20Q0-28-10-16Z'} fill={s.id==='ana'?'#773042':'#30251f'}/>
        <circle cx="-4" cy="-17" r="5" fill="none" stroke="#574136" strokeWidth="1.7"/><circle cx="5" cy="-17" r="5" fill="none" stroke="#574136" strokeWidth="1.7"/>
        {s.id==='ana'&&[-1,1].map(v=><path key={v} d={`M${v*9}-15v18`} stroke="#773042" strokeWidth="4"/>)}
      </g>}
      {(s.id==='bouquet'||s.id==='ring'||s.id==='heart')&&<g>
        <rect x="-13" y="-12" width="26" height="24" rx="3" fill={s.id==='heart'?'#a42d42':s.id==='ring'?'#426d54':'#af5360'}/>
        <path d="M0-11V11M-13 0H13" stroke="#edcb79" strokeWidth="3"/><path d="M-4-13Q-13-19-8-23Q-1-24 0-14Q1-24 8-23Q13-19 4-13Z" fill="#ebd18b"/>
      </g>}
      {(s.id==='ana'||s.id==='pedro'||s.id==='tree'||s.id==='bouquet'||s.id==='ring'||s.id==='heart')&&<circle r="25" fill="none" stroke="#f2d393" strokeWidth="1" opacity=".36"/>}
      {!(s.id==='ana'||s.id==='pedro'||s.id==='tree'||s.id==='bouquet'||s.id==='ring'||s.id==='heart')&&<circle r="5" fill="#f5d995" opacity=".75"/>}
    </g>)}
    <text x="450" y="574" textAnchor="middle" fontSize="12" letterSpacing="4" fill="#fff0d4">VILA DE VERÃO · LUZES · FLORES · NATAL</text>
  </svg>
}
function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return !!canvas.getContext('webgl2')
  } catch { return false }
}
function Sky() {
  return <div className="sky" aria-hidden="true">
    <div className="aurora"/>
    <div className="stars">{Array.from({length:32},(_,i) => <i key={i} style={{
      left: ((i*73.137+19)%100)+'%', top: ((i*i*17.31+7)%58)+'%',
      width: i%8===0 ? 2.5 : 1.5, height: i%8===0 ? 2.5 : 1.5, opacity: 0.18+(i%5)*0.10
    }}/>)}</div>
    <svg className="mountains" viewBox="0 0 1440 430" preserveAspectRatio="none">
      <path fill="#354d46" d="M0 265Q120 180 265 232T530 214Q670 170 814 230T1120 214Q1290 174 1440 226V430H0Z"/>
      <path fill="#527253" d="M0 315Q175 225 356 290T694 276Q880 219 1045 288T1440 258V430H0Z"/>
      <path fill="#344b3b" d="M0 359Q160 285 330 344T682 326Q887 275 1064 336T1440 312V430H0Z"/>
    </svg>
    <div className="horizon"/>
  </div>
}
function App() {
  const [entered,setEntered] = useState(false)
  const [progress,setProgress] = useState<Discovery[]>(readProgress)
  const [panel,setPanel] = useState<Place | 'help' | 'map' | null>(null)
  const [focus,setFocus] = useState<{place: Place | 'home'; key:number}>({place:'home',key:0})
  const [color,setColor] = useState<string>(readDecoration)
  const [decorated,setDecorated] = useState(false)
  const [ornaments,setOrnaments] = useState<string[]>(readOrnaments)
  const [openedGifts,setOpenedGifts] = useState<string[]>(readOpenedGifts)
  const [lights,setLights] = useState(true)
  const [computerOn,setComputerOn] = useState(false)
  const [line,setLine] = useState(0)
  const [note,setNote] = useState('')
  const [giftStarted,setGiftStarted] = useState(false)
  const [hovered,setHovered] = useState<Place | null>(null)
  const [workshopPick,setWorkshopPick] = useState<number | null>(null)
  const [finalStage,setFinalStage] = useState<'closed'|'opening'|'message'>('closed')
  const [toast,setToast] = useState('')
  const [webgl] = useState(hasWebGL)
  const [reduced,setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const toastTimer = useRef<number | undefined>(undefined)
  const finalTimer = useRef<number | undefined>(undefined)
  const dialogRef = useRef<HTMLDivElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  const unlocked = progress.length===discoveries.length
  useEffect(() => { try { localStorage.setItem(storageKey,JSON.stringify(progress)) } catch { /* storage may be disabled */ } },[progress])
  useEffect(() => { try { localStorage.setItem('wonderland-color-v1',color) } catch { /* storage may be disabled */ } },[color])
  useEffect(() => { try { localStorage.setItem('wonderland-ornaments-v1',JSON.stringify(ornaments)) } catch { /* storage may be disabled */ } },[ornaments])
  useEffect(() => { try { localStorage.setItem('wonderland-opened-gifts-v1',JSON.stringify(openedGifts)) } catch { /* storage may be disabled */ } },[openedGifts])
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(media.matches)
    media.addEventListener('change',change)
    return () => media.removeEventListener('change',change)
  },[])
  useEffect(() => () => { window.clearTimeout(toastTimer.current); window.clearTimeout(finalTimer.current) },[])
  function notify(message: string) {
    setToast(message); window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''),3200)
  }
  function complete(id: Discovery) {
    if (progress.includes(id)) return
    setProgress(p => p.includes(id) ? p : [...p,id])
    notify(progress.length===discoveries.length-1 ? 'Um presente dourado apareceu na praça!' : 'Descoberta registrada')
  }
  function select(place: Place) {
    if (place==='final' && !unlocked) return
    if (!panel) lastFocus.current = document.activeElement as HTMLElement
    setFocus(f => ({place,key:f.key+1}))
    setPanel(place); setNote(''); setWorkshopPick(null)
    setGiftStarted(false)
    if (place==='guide') { setLine(0); complete('guide') }
    if (place==='ana'||place==='pedro') complete(place)
    if (place==='bouquet'||place==='ring'||place==='heart'||place==='gift') {
      complete('gift')
      const id=place==='gift'?'bouquet':place
      setOpenedGifts(s=>s.includes(id)?s:[...s,id])
      setNote('')
    }
    if (place==='house'||place==='future') complete('house')
    if (place==='station') complete('station')
    if (place==='workshop') complete('workshop')
  }
  function closePanel() {
    setPanel(null); setNote('')
    window.setTimeout(() => lastFocus.current?.focus(),0)
  }
  function home() { setPanel(null); setFocus(f => ({place:'home',key:f.key+1})) }
  function openPanel(p: 'help' | 'map') {
    lastFocus.current = document.activeElement as HTMLElement
    setPanel(p)
  }
  useEffect(() => {
    if (!panel) return
    const timer = window.setTimeout(() => dialogRef.current?.focus(),30)
    const key = (e: KeyboardEvent) => {
      if (e.key==='Escape') { setPanel(null); window.setTimeout(() => lastFocus.current?.focus(),0) }
      if (e.key==='Tab' && dialogRef.current) {
        const els = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex="0"]'))
        if (!els.length) { e.preventDefault(); return }
        if (e.shiftKey && (document.activeElement===els[0] || document.activeElement===dialogRef.current)) { e.preventDefault(); els.at(-1)?.focus() }
        else if (!e.shiftKey && document.activeElement===els.at(-1)) { e.preventDefault(); els[0].focus() }
      }
    }
    window.addEventListener('keydown',key)
    return () => { window.clearTimeout(timer); window.removeEventListener('keydown',key) }
  },[panel])
  function openFinal() {
    setPanel(null); setFinalStage('opening')
    finalTimer.current = window.setTimeout(() => setFinalStage('message'),reduced ? 100 : 1900)
  }
  function decorate(c: string) {
    setColor(c); setDecorated(true); setOrnaments(o => [...o,c].slice(-8)); complete('tree')
  }
  function enter() { setEntered(true); setFocus(f => ({place:'home',key:f.key+1})) }
  const PanelIcon = panel && panel!=='help' && panel!=='map' ? icons[panel] : Sparkles
  const fallback = <HolidayFallback onSelect={select}/>
  const selectedPresent=holiday.presents.find(p=>p.id===panel)
  return <main className={'wonderland '+(entered ? 'exploring' : 'intro')}>
    <Sky/>
    <div className="scene-wrap">
      {webgl ? <SceneBoundary fallback={fallback}><React.Suspense fallback={<div className="scene-loading">Preparando a vila…</div>}>
        <VillageScene onSelect={select} onHover={setHovered} decorated={decorated || progress.includes('tree')} color={color} lights={lights} unlocked={unlocked} focus={focus} reduced={reduced}
          ornaments={ornaments} onOrnament={() => { select('tree'); setNote(wonderland.notes[0]) }}/>
      </React.Suspense></SceneBoundary> : fallback}
    </div>
    <div className="shade" aria-hidden="true"/>
    <header className="topbar">
      <div className="brand"><span className="brand-mark"><Sun size={23} strokeWidth={1.25}/></span>
        <span className="brand-name">Wonderland<small>NATAL DE VERÃO · BRASIL</small></span></div>
      {entered && <button className="icon-button" onClick={() => openPanel('help')} aria-label="Ajuda"><HelpCircle size={20}/></button>}
    </header>
    {!entered && <>
      <section className="hero">
        <div className="eyebrow"><span className="gold-line"/> UMA EXPERIÊNCIA DE NATAL</div>
        <h1>Christmas<br/><em>Wonderland</em></h1>
        <div className="hero-rule"><span/><Star size={12} fill="currentColor"/><span/></div>
        <p className="greeting">{wonderland.greeting}</p>
        <p className="invitation">{wonderland.invitation}</p>
        <button className="enter-button" onClick={enter}>ENTRAR NO MEU MUNDO <ArrowRight size={19}/></button>
        <button className="skip" onClick={enter}>Pular introdução</button>
      </section>
      <footer className="intro-footer"><span><span className="live-dot"/> VILA DE VERÃO INTERATIVA</span><span className="footer-right">UM PRESENTE DE NATAL <Star size={12}/></span></footer>
      <div className="scene-caption"><span className="caption-line"/> PRAÇA CENTRAL <span className="caption-line"/></div>
    </>}
    {entered && <>
      <div className="explore-heading"><div className="eyebrow"><span className="gold-line"/> CHRISTMAS WONDERLAND · BRASIL</div><h2>Praça de verão</h2><p>Toque nas pessoas e nos presentes para explorar.</p></div>
      <div className="bottom-dock">
        <div className="progress-block"><div className="progress-label"><Sparkles size={15}/> Descobertas <strong>{progress.length}/{discoveries.length}</strong></div>
          <div className="progress-track"><span style={{width:(progress.length/discoveries.length*100)+'%'}}/></div></div>
        <div className="dock-actions">
          <button onClick={home} aria-label="Voltar à praça" title="Voltar à praça"><Compass size={20}/><span>Praça</span></button>
          <button onClick={() => openPanel('map')}><Map size={20}/><span>Mapa</span></button>
          <button onClick={() => openPanel('help')}><HelpCircle size={20}/><span>Ajuda</span></button>
        </div>
      </div>
      <div className="gesture-hint"><RotateCcw size={14}/> Arraste para explorar</div>
      {hovered&&<div className="hover-tooltip" aria-live="polite"><Sparkles size={15}/>{names[hovered]} <span>· toque para abrir</span></div>}
    </>}
    {panel && <div className="modal-backdrop" onMouseDown={e => { if (e.target===e.currentTarget) closePanel() }}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabIndex={-1} ref={dialogRef}>
        <button className="close" onClick={closePanel} aria-label="Fechar"><X size={20}/></button>
        <div className="dialog-icon"><PanelIcon size={23}/></div>
        <h2 id="dialog-title">{panel==='help' ? 'Como explorar' : panel==='map' ? 'Mapa da vila' : names[panel]}</h2>
        {panel==='help' && <><p>Arraste para girar a câmera. Use a roda do mouse ou dois dedos para aproximar. Toque nos objetos para interagir.</p>
          <p>No teclado, use as setas ou WASD para mover a visão. O mapa oferece acesso direto a cada lugar.</p>
          <button className="small-action" onClick={() => setPanel('map')}>Abrir mapa <ArrowRight size={16}/></button>
          <p className="text-action"><Sparkles size={16}/> Explore as luzes e as surpresas da vila.</p></>}
        {panel==='map' && <div className="map-list">{discoveries.map(d => { const Icon = icons[d.id]; return <button key={d.id} onClick={() => select(d.id)}><Icon size={19}/><span>{names[d.id]}</span><small>{progress.includes(d.id) ? '✓' : '→'}</small></button> })}
          <button onClick={()=>select('future')}><Home size={19}/><span>Nossa futura casa</span><small>→</small></button>
          {holiday.presents.map(p=>{const Icon=icons[p.id as Place];return <button key={p.id} onClick={()=>select(p.id as Place)}><Icon size={19}/><span>{p.title}</span><small>{openedGifts.includes(p.id)?'✓':'→'}</small></button>})}
          {unlocked && <button onClick={() => select('final')}><Star size={19}/> Presente especial <small>→</small></button>}</div>}
        {panel==='guide' && <><p className="dialog-text" key={line}>{guideLines[line===0 && unlocked ? 3 : line]}</p>
          <div className="dialog-options"><button className="small-action" onClick={() => setLine(l => (l+1)%guideLines.length)}>Conversar mais <ArrowRight size={16}/></button>
          <button className="text-action" onClick={() => setPanel('map')}>Mostrar mapa</button></div></>}
        {(panel==='ana'||panel==='pedro')&&(()=>{const person=panel==='ana'?holiday.ana:holiday.pedro;return <article className={'profile-card profile-'+panel}>
          <div className="portrait-frame"><img src={person.image} alt={'Fotografia de '+person.shortName} loading="lazy"/><span className="portrait-sparkle"><Sparkles size={18}/></span></div>
          <div className="profile-copy"><span className="profile-label"><Sparkles size={13}/>{person.label}</span>
            <h3>{person.name}</h3>{person.paragraphs.map((text,i)=><p key={i}>{text}</p>)}
            <blockquote>{person.closing}</blockquote></div>
        </article>})()}
        {selectedPresent&&<article className={'present-letter letter-'+selectedPresent.id}>
          <p className="present-subtitle">{selectedPresent.subtitle}</p>
          {giftStarted&&webgl?<SceneBoundary fallback={<div className="hearth"><Gift size={42}/></div>}><React.Suspense fallback={<div className="hearth"><Gift size={42}/></div>}><GiftReveal kind={selectedPresent.id}/></React.Suspense></SceneBoundary>:<div className="gift-preview"><Gift size={54}/></div>}
          {giftStarted?<p className="quote gift-message">{selectedPresent.message}</p>:<button className="small-action" onClick={()=>{setGiftStarted(true);setOpenedGifts(s=>s.includes(selectedPresent.id)?s:[...s,selectedPresent.id]);complete('gift')}}>Abrir este presente <Gift size={16}/></button>}
          <div className="gift-selector">{holiday.presents.map((p,i)=><button key={p.id} aria-label={'Ver presente '+(i+1)} aria-current={panel===p.id} onClick={()=>select(p.id as Place)} style={{'--gift-color':p.colour} as React.CSSProperties}><Gift size={18}/></button>)}</div>
        </article>}
        {panel==='workshop'&&<><p>A casa da Ana Júlia tem uma luz acolhedora. Dá para imaginar risadas, livros sobre a mesa e um fim de tarde bem tranquilo.</p>
          {webgl?<SceneBoundary fallback={<div className="hearth">✦ ♨ ✦</div>}><React.Suspense fallback={<div className="hearth">✦ ♨ ✦</div>}><CabinInterior variant="ana" lit={lights}/></React.Suspense></SceneBoundary>:<div className="hearth">✦ ♨ ✦</div>}
          <p className="quote">{holiday.houses.ana.message}</p>
          <button className="text-action" onClick={()=>{setLights(v=>!v);setNote(lights?'A luz da sala se apagou devagar.':'A sala ganhou luz outra vez.')}}><Sparkles size={16}/>{lights?'Apagar a luz':'Acender a luz'}</button>{note&&<p>{note}</p>}</>}
        {(panel==='house'||panel==='future')&&<><div className="future-home-badge"><Home size={17}/> UM SONHO A DOIS</div>
          <p>A casa que representa um sonho tranquilo e carinhoso, pensada para ser o nosso cantinho de paz.</p>
          {webgl?<SceneBoundary fallback={<div className="hearth">✦ ♨ ✦</div>}><React.Suspense fallback={<div className="hearth">✦ ♨ ✦</div>}><CabinInterior variant="future" lit={lights}/></React.Suspense></SceneBoundary>:<div className="hearth">✦ ♨ ✦</div>}
          <div className="future-home-story">{holiday.houses.future.message.split('\n\n').map((p,i)=><p className={i===0?'quote':''} key={i}>{p}</p>)}</div>
          <div className="future-home-footer"><Sparkles size={16}/> Com carinho, para um futuro que a gente ainda vai escrever.</div></>}
        {panel==='station'&&<><p>A mesa do Pedro já tem mais um projeto começado.</p>
          {webgl?<SceneBoundary fallback={<div className="hearth">💡</div>}><React.Suspense fallback={<div className="hearth">💡</div>}><CabinInterior variant="pedro" lit={lights} computerOn={computerOn}/></React.Suspense></SceneBoundary>:<div className="hearth">✦ ♨ ✦</div>}
          <p className="quote">{holiday.houses.pedro.message}</p>
          <button className="small-action" onClick={()=>{setComputerOn(v=>!v);setNote(n=>n?'':'Uma ideia nova acaba de aparecer na tela!')}}><Sparkles size={16}/>{computerOn?'Desligar o computador':'Ligar o computador'}</button>{note&&<p>{note}</p>}</>}
        {panel==='tree' && <><div className="tree-letter">{holiday.treeMessage.map((p,i)=><p key={i} className={i===holiday.treeMessage.length-1?'quote':''}>{p}</p>)}</div><p>Escolha uma cor para adicionar um enfeite à árvore.</p>
          <div className="swatches">{wonderland.colors.map(c => <button key={c} style={{background:c}} aria-label={'Adicionar enfeite '+c} onClick={() => decorate(c)} className={decorated && color===c ? 'selected' : ''}/>)}</div>
          <button className="text-action" onClick={() => setLights(v => !v)}><Sparkles size={16}/> {lights ? 'Apagar luzes' : 'Acender luzes'}</button>
          <button className="text-action" onClick={() => setNote(wonderland.notes[0])}>Ler um enfeite</button>{note && <p className="quote">{note}</p>}</>}
        {panel==='final' && <><p>Um presente dourado espera por você.</p><button className="small-action" onClick={openFinal}>Abrir presente <Gift size={17}/></button></>}
      </div>
    </div>}
    {finalStage!=='closed' && <div className={'final-overlay '+finalStage} role="dialog" aria-modal="true" aria-label="Surpresa de Natal">
      <div className="confetti">{Array.from({length:42},(_,i) => <i key={i} style={{left:(i*37%100)+'%',top:(i*23%100)+'%',animationDelay:(i%8)*0.12+'s'}}/>)}</div>
      {finalStage==='opening' ? (webgl && !reduced ? <SceneBoundary fallback={<Gift size={80}/>}><React.Suspense fallback={<Gift size={80}/>}><FinalGift/></React.Suspense></SceneBoundary> : <Gift size={80}/>) : <div className="final-card"><Star size={30}/><div className="eyebrow">UMA MENSAGEM PARA VOCÊ</div><h2>Feliz Natal!</h2>
        {wonderland.finalMessage.split('\n\n').map((p,i) => <p key={i}>{p}</p>)}
        <button className="small-action" onClick={() => { setFinalStage('closed'); home() }}>Voltar à vila <ArrowRight size={16}/></button></div>}
    </div>}
    {toast && <div className="toast" role="status"><Sparkles size={16}/>{toast}</div>}
  </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
