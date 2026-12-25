import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

export type Place = 'guide' | 'ana' | 'pedro' | 'gift' | 'bouquet' | 'ring' | 'heart' | 'workshop' | 'house' | 'future' | 'station' | 'tree' | 'final'
type SceneProps = {
  onSelect: (place: Place) => void
  onHover: (place: Place | null) => void
  decorated: boolean
  ornaments: string[]
  onOrnament: () => void
  color: string
  lights: boolean
  unlocked: boolean
  focus: { place: Place | 'home'; key: number }
  reduced: boolean
}
const gold = '#d8ad59'
const stone = '#d2bb98'
const wood = '#633b2d'
function Glow({ p, color = '#ffc66c', size = 0.6 }: { p: [number,number,number]; color?: string; size?: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const ctx = canvas.getContext('2d')!
    const g = ctx.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0,'rgba(255,255,255,0.9)')
    g.addColorStop(0.2,'rgba(255,255,255,0.32)')
    g.addColorStop(1,'rgba(255,255,255,0)')
    ctx.fillStyle=g; ctx.fillRect(0,0,64,64)
    return new THREE.CanvasTexture(canvas)
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return <sprite position={p} scale={[size,size,1]}><spriteMaterial map={texture} color={color}
    transparent opacity={0.65} blending={THREE.AdditiveBlending} depthWrite={false}/></sprite>
}
function Rod({ a, b, radius, color }: { a: [number,number,number]; b: [number,number,number]; radius: number; color: string }) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b)
  const dir = end.clone().sub(start)
  const mid = start.clone().addScaledVector(dir,0.5)
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize())
  return <mesh position={mid} quaternion={q} castShadow><cylinderGeometry args={[radius*0.72,radius,dir.length(),7]}/>
    <meshStandardMaterial color={color}/></mesh>
}
function Lamp({ x, z }: { x: number; z: number }) {
  return <group position={[x,0.1,z]}>
    <mesh position={[0,0.07,0]}><cylinderGeometry args={[0.16,0.22,0.14,12]}/><meshStandardMaterial color="#334442"/></mesh>
    <Rod a={[0,0.1,0]} b={[0,1.18,0]} radius={0.055} color="#30413c"/>
    <Box p={[0,1.16,0]} s={[0.32,0.08,0.32]} c="#38453d"/>
    <Box p={[0,1.37,0]} s={[0.22,0.34,0.22]} c="#ffca78" glow={2.2}/>
    {[-1,1].map(s => <Box key={s} p={[s*0.13,1.37,0.13]} s={[0.027,0.4,0.027]} c="#36443c"/>)}
    <mesh position={[0,1.58,0]}><coneGeometry args={[0.25,0.18,4]}/><meshStandardMaterial color="#35433c"/></mesh>
    <Glow p={[0,1.37,0]} size={1.15}/>
  </group>
}
function Blossom({ p, color, size = 1 }: { p:[number,number,number]; color:string; size?:number }) {
  return <group position={p} scale={size}>
    {Array.from({length:6},(_,i)=>{
      const a=i*Math.PI/3
      return <Oval key={i} p={[Math.cos(a)*.095,.025,Math.sin(a)*.095]} s={[.065,.035,.085]} c={color}/>
    })}
    <Oval p={[0,.06,0]} s={[.06,.045,.06]} c="#edc875"/>
  </group>
}
function FlowerHead({p,color,size=1}:{p:[number,number,number];color:string;size?:number}) {
  return <group position={p} scale={size}>
    {Array.from({length:8},(_,i)=>{
      const a=i*Math.PI/4
      return <Oval key={i} p={[Math.cos(a)*.14,Math.sin(a)*.14,0]} s={[.12,.075,.045]} rot={[0,0,a]} c={color}/>
    })}
    <Oval p={[0,0,.045]} s={[.075,.075,.055]} c="#edc875"/>
  </group>
}
function Capybara({ reduced }: { reduced: boolean }) {
  const head = useRef<THREE.Group>(null)
  useFrame(({clock}) => { if (head.current && !reduced) head.current.rotation.z = Math.sin(clock.elapsedTime*1.1)*0.06 })
  return <group position={[6.1,0.12,3.75]} rotation={[0,-0.5,0]} scale={0.82}>
    <mesh position={[0,0.58,0]} scale={[0.65,0.38,0.34]} castShadow><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#a8744c"/></mesh>
    {[-0.35,0.35].map(x => [-0.2,0.2].map(z => <group key={x+','+z}>
      <Rod a={[x,0.68,z]} b={[x*1.16,0.1,z]} radius={0.075} color="#875739"/>
      <Box p={[x*1.16+0.035,0.065,z]} s={[0.17,0.13,0.13]} c="#403128"/>
    </group>))}
    <group ref={head} position={[0.43,0.62,0]}>
      <mesh position={[0.19,0.23,0]} scale={[0.28,0.32,0.25]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#a87650"/></mesh>
      <mesh position={[0.43,0.17,0]} scale={[0.29,0.14,0.18]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#c39467"/></mesh>
      <Ball p={[0.61,0.19,0]} r={0.065} c="#49352c"/>
      {[-1,1].map(s => <group key={s}>
        <Ball p={[0.22,0.3,s*0.2]} r={0.035} c="#211c19"/>
        <Ball p={[0.05,0.47,s*0.15]} r={0.11} c="#a87650"/>
      </group>)}
      <Ball p={[0.24,0.45,0]} r={0.18} c="#904539"/>
      {[-1,1].map(s=><Ball key={s} p={[0.21,0.45,s*0.13]} r={0.018} c="#f4c87e"/>)}
    </group>
  </group>
}
function Oval({ p, s, c, roughness = 0.8, rot = [0,0,0] }: { p: [number,number,number]; s: [number,number,number]; c: string; roughness?: number; rot?:[number,number,number] }) {
  return <mesh position={p} scale={s} rotation={rot} castShadow><sphereGeometry args={[1,24,18]}/><meshStandardMaterial color={c} roughness={roughness}/></mesh>
}
function roundedPath(width: number, height: number, radius: number) {
  const x=width/2,y=height/2,r=Math.min(radius,x,y),path=new THREE.Path()
  path.moveTo(-x+r,-y);path.lineTo(x-r,-y);path.quadraticCurveTo(x,-y,x,-y+r)
  path.lineTo(x,y-r);path.quadraticCurveTo(x,y,x-r,y);path.lineTo(-x+r,y)
  path.quadraticCurveTo(-x,y,-x,y-r);path.lineTo(-x,-y+r);path.quadraticCurveTo(-x,-y,-x+r,-y)
  path.closePath();return path
}
function Glasses({color,shape}:{color:string;shape:'soft'|'square'}) {
  const geometry=useMemo(()=>{
    const frame=new THREE.Shape(),outer=roundedPath(.31,.22,shape==='soft'?.105:.045)
    frame.curves=outer.curves;frame.currentPoint=outer.currentPoint.clone()
    frame.holes.push(roundedPath(.258,.164,shape==='soft'?.078:.025))
    return new THREE.ShapeGeometry(frame)
  },[shape])
  useEffect(()=>()=>geometry.dispose(),[geometry])
  return <group>
    {[-1,1].map(side=><mesh key={side} geometry={geometry} position={[side*.16,1.49,.293]}><meshStandardMaterial color={color} metalness={.14} roughness={.34}/></mesh>)}
    <Box p={[0,1.49,.294]} s={[.075,.035,.035]} c={color}/>
  </group>
}
function Snowman({ reduced }: { reduced: boolean }) {
  const head=useRef<THREE.Group>(null)
  useFrame(({clock})=>{if(head.current&&!reduced)head.current.rotation.y=Math.sin(clock.elapsedTime*1.15)*.10})
  return <group position={[3.75,.12,.85]} scale={.86}>
    <Oval p={[0,.47,0]} s={[.43,.45,.36]} c="#f5f0e5"/>
    <group ref={head} position={[0,.93,0]}>
      <Oval p={[0,.22,0]} s={[.33,.34,.31]} c="#fffaf0"/>
      <Oval p={[-.11,.25,.273]} s={[.042,.048,.025]} c="#24333a"/><Oval p={[.11,.25,.273]} s={[.042,.048,.025]} c="#24333a"/>
      <mesh position={[0,.17,.29]} rotation={[Math.PI/2,0,0]}><coneGeometry args={[.075,.26,12]}/><meshStandardMaterial color="#e98d49"/></mesh>
      {[-1,1].map(side=><Oval key={side} p={[side*.21,.11,.235]} s={[.065,.045,.025]} c="#e6aaa0"/>)}
      {[-.08,0,.08].map((x,i)=><Oval key={x} p={[x,.02+Math.abs(x)*-.25,.292]} s={[.022,.026,.02]} c="#55443a"/>)}
    </group>
    <mesh position={[0,1.29,0]}><cylinderGeometry args={[.36,.36,.065,24]}/><meshStandardMaterial color="#243840"/></mesh>
    <mesh position={[0,1.49,0]}><cylinderGeometry args={[.23,.26,.34,24]}/><meshStandardMaterial color="#243840"/></mesh>
    <mesh position={[0,1.40,.01]}><cylinderGeometry args={[.266,.266,.07,24]}/><meshStandardMaterial color="#b85148"/></mesh>
    <mesh position={[0,.83,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.29,.09,12,32]}/><meshStandardMaterial color="#b84b49"/></mesh>
    <Oval p={[.22,.66,.19]} s={[.09,.25,.075]} c="#b84b49"/>
    {[.62,.43,.24].map(y=><Oval key={y} p={[0,y,.34]} s={[.055,.055,.03]} c="#48545a"/>)}
    {[-1,1].map(side=><Rod key={side} a={[side*.32,.72,0]} b={[side*.66,.96,0]} radius={.055} color="#76503b"/>)}
  </group>
}
function Couple({person,reduced}:{person:'ana'|'pedro';reduced:boolean}) {
  const ref=useRef<THREE.Group>(null)
  const ana=person==='ana'
  useFrame(({clock})=>{if(ref.current&&!reduced)ref.current.position.y=.12+Math.sin(clock.elapsedTime*1.35+(ana?0:.65))*.018})
  const frameColor=ana?'#9a4c48':'#252c35'
  const hair=ana?'#783c38':'#30251f'
  const curls=useMemo(()=>Array.from({length:18},(_,i)=>{
    const row=Math.floor(i/9),col=i%9,angle=(col/9)*Math.PI*2+(row%2)*.28
    return [Math.cos(angle)*(.27-row*.045),1.78+row*.11,Math.sin(angle)*(.255-row*.025)] as [number,number,number]
  }),[])
  return <group ref={ref} position={[ana ? -.64 : .64,0,2.5]} scale={ana ? .91 : 1}>
    <Oval p={[0,.09,0]} s={[.47,.10,.40]} c="#725b45"/>
    <Oval p={[-.17,.19,.08]} s={[.14,.15,.23]} c="#252832"/><Oval p={[.17,.19,.08]} s={[.14,.15,.23]} c="#252832"/>
    <mesh position={[-.17,.49,.04]}><capsuleGeometry args={[.12,.42,4,10]}/><meshStandardMaterial color={ana?'#1e2429':'#202834'} roughness={.7}/></mesh>
    <mesh position={[.17,.49,.04]}><capsuleGeometry args={[.12,.42,4,10]}/><meshStandardMaterial color={ana?'#1e2429':'#202834'} roughness={.7}/></mesh>
    <Oval p={[0,.96,0]} s={[.36,.51,.28]} c={ana?'#252b31':'#202633'}/>
    <Oval p={[0,.98,.249]} s={[ana ? .145 : .135,.38,.045]} c={ana?'#d88d96':'#f2eee7'}/>
    {ana&&<Oval p={[0,.93,.292]} s={[.022,.30,.018]} c="#b65f6d"/>}
    {!ana&&<>
      <Oval p={[-.215,1.04,.14]} s={[.14,.35,.16]} c="#1d2631"/>
      <Oval p={[.215,1.04,.14]} s={[.14,.35,.16]} c="#1d2631"/>
      <mesh position={[0,1.20,.315]} rotation={[0,0,Math.PI/2]}><torusGeometry args={[.10,.045,10,24]}/><meshStandardMaterial color="#30604e"/></mesh>
      <Oval p={[0,1.20,.32]} s={[.08,.055,.05]} c="#bd5553"/>
    </>}
    <Oval p={[0,1.35,0]} s={[.13,.18,.14]} c="#e8c4a8"/>
    <Oval p={[0,1.60,0]} s={[.34,.39,.30]} c="#efd0b1"/>
    <Oval p={[-.335,1.58,0]} s={[.072,.10,.09]} c="#e9c5a7"/>
    <Oval p={[.335,1.58,0]} s={[.072,.10,.09]} c="#e9c5a7"/>
    {ana?<>
      <Oval p={[0,1.78,-.055]} s={[.38,.35,.31]} c={hair}/>
      <Oval p={[0,1.12,-.17]} s={[.40,.68,.23]} c={hair}/>
      <RoundedBox args={[.17,1.22,.15]} radius={.07} smoothness={5} position={[-.30,1.02,.13]} castShadow>
        <meshStandardMaterial color={hair} roughness={.82}/>
      </RoundedBox>
      <RoundedBox args={[.17,1.22,.15]} radius={.07} smoothness={5} position={[.30,1.02,.13]} castShadow>
        <meshStandardMaterial color={hair} roughness={.82}/>
      </RoundedBox>
      <Oval p={[-.365,1.00,.205]} s={[.025,.49,.018]} c="#995149"/><Oval p={[.365,1.00,.205]} s={[.025,.49,.018]} c="#995149"/>
      <Oval p={[-.115,1.56,.265]} s={[.032,.037,.024]} c="#68423b"/><Oval p={[.115,1.56,.265]} s={[.032,.037,.024]} c="#68423b"/>
      <Oval p={[-.21,1.42,.238]} s={[.065,.034,.022]} c="#d99291"/><Oval p={[.21,1.42,.238]} s={[.065,.034,.022]} c="#d99291"/>
    </>:<>
      <Oval p={[0,1.77,-.015]} s={[.38,.27,.32]} c={hair}/>
      {curls.map((p,i)=><Oval key={i} p={p} s={[.09,.085,.085]} c={i%3===0?'#49372d':hair}/>) }
      <Oval p={[0,1.31,.255]} s={[.20,.11,.09]} c="#49352c"/>
      <Oval p={[0,1.24,.265]} s={[.09,.12,.07]} c="#49352c"/>
      <Oval p={[-.115,1.56,.267]} s={[.031,.035,.022]} c="#45362f"/><Oval p={[.115,1.56,.267]} s={[.031,.035,.022]} c="#45362f"/>
    </>}
    <Glasses color={frameColor} shape={ana?'soft':'square'}/>
    <Oval p={[0,1.47,.285]} s={[.045,.055,.045]} c="#d9ae8c"/>
    <mesh position={[0,1.36,.29]}><torusGeometry args={[.065,.012,7,20,Math.PI]}/><meshStandardMaterial color="#9b5149"/></mesh>
    {[-1,1].map(side=>{
      const isInner=ana?side===1:side===-1
      return <group key={side}>
        <Rod a={[side*.28,1.14,.02]} b={[side*(isInner ? .43 : .42),.83,.20]} radius={.105} color={ana?'#252b31':'#202834'}/>
        <Rod a={[side*(isInner ? .43 : .42),.83,.20]} b={[side*(isInner ? .55 : .50),isInner ? .67 : .66,.23]} radius={.085} color={ana?'#eac7aa':'#dfc0a3'}/>
        <Oval p={[side*(isInner ? .55 : .50),isInner ? .67 : .66,.23]} s={[.085,.085,.075]} c="#efd0b1"/>
      </group>
    })}
    <Oval p={[0,1.09,.318]} s={[.055,.065,.04]} c={gold}/>
  </group>
}
const positions: Record<Place | 'home', [number, number, number]> = {
  home: [1.1, 1.8, 1], tree: [1.5, 2.4, 0], guide: [3.75, 0.9, 0.85],
  ana: [-0.64, 0.9, 2.5], pedro: [0.64, 0.9, 2.5],
  gift: [3.4, 0.7, 2.85], bouquet: [2.75, 0.7, 2.85], ring: [4.05, 0.7, 2.85], heart: [3.4, 0.7, 3.55],
  workshop: [-5.2, 1.4, -1.3], house: [5.5, 1.4, -2.2], future: [5.5, 1.4, -2.2],
  station: [-1.4, 1.4, -3.55], final: [0, 0.7, 4.8],
}
function rand(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
function Box({ p, s, c, rot = [0, 0, 0], glow = 0 }: {
  p: [number, number, number]; s: [number, number, number]; c: string;
  rot?: [number, number, number]; glow?: number
}) {
  return <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={glow} roughness={0.76}/>
  </mesh>
}
function Ball({ p, r, c, glow = 0 }: { p: [number, number, number]; r: number; c: string; glow?: number }) {
  return <mesh position={p} castShadow><sphereGeometry args={[r, 12, 10]}/>
    <meshStandardMaterial color={c} emissive={c} emissiveIntensity={glow} roughness={0.35}/></mesh>
}
function Hit({ id, onSelect, onHover, children }: { id: Place; onSelect: SceneProps['onSelect']; onHover?: SceneProps['onHover']; children: React.ReactNode }) {
  const [hot,setHot]=useState(false)
  const animated=useRef<THREE.Group>(null)
  useFrame((_,dt)=>{
    if(!animated.current)return
    const goal=hot?1.035:1,current=animated.current.scale.x
    animated.current.scale.setScalar(current+(goal-current)*(1-Math.exp(-dt*12)))
  })
  const select = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta < 6) onSelect(id)
  }
  return <group ref={animated} onClick={select}
    onPointerOver={e=>{e.stopPropagation();setHot(true);onHover?.(id);document.body.style.cursor='pointer'}}
    onPointerOut={()=>{setHot(false);onHover?.(null);document.body.style.cursor=''}}>{children}</group>
}
function House({ at, tint, sign }: { at: [number, number, number]; tint: string; sign: string }) {
  return <group position={at}>
    <Box p={[0, 0.08, 0]} s={[2.8, 0.22, 2.2]} c="#897052"/>
    <Box p={[0, 0.95, 0]} s={[2.45, 1.75, 1.85]} c={tint}/>
    {Array.from({length: 6}, (_, i) => <Box key={i} p={[0, 0.28+i*0.27, 0.935]} s={[2.45, 0.018, 0.025]} c="#442e28"/>)}
    <Box p={[-0.6, 0.74, 0.97]} s={[0.62, 1.3, 0.12]} c="#382820"/>
    <Box p={[-0.6, 0.72, 1.04]} s={[0.48, 1.12, 0.07]} c="#885837"/>
    <Ball p={[-0.42, 0.72, 1.1]} r={0.045} c={gold}/>
    <Box p={[0.58, 1.15, 0.98]} s={[0.85, 0.8, 0.15]} c="#39291f"/>
    <Box p={[0.58, 1.15, 1.065]} s={[0.66, 0.62, 0.05]} c="#ffbb63" glow={1.7}/>
    <Box p={[0.58, 1.15, 1.11]} s={[0.055, 0.65, 0.05]} c={wood}/>
    <Box p={[0.58, 1.15, 1.11]} s={[0.7, 0.055, 0.05]} c={wood}/>
    <Box p={[0,1.64,.97]} s={[2.48,.07,.07]} c="#f0d8b0"/>
    <mesh position={[-.6,1.16,1.115]}><torusGeometry args={[.16,.035,8,24]}/><meshStandardMaterial color="#4d8657"/></mesh>
    {[-1,1].map(side=><Ball key={side} p={[-.6+side*.10,1.16+side*.10,1.14]} r={.045} c={side===1?'#c85c56':'#ddb868'}/>)}
    <Box p={[0, 1.86, 0]} s={[2.85, 0.16, 2.25]} c="#41291f"/>
    <mesh position={[0,1.88,0.94]}>
      <shapeGeometry args={[new THREE.Shape().moveTo(-1.16,0).lineTo(0,0.66).lineTo(1.16,0).lineTo(-1.16,0)]}/>
      <meshStandardMaterial color={tint} side={THREE.DoubleSide}/>
    </mesh>
    {[-1, 1].map(side => <group key={side} position={[side*0.69, 2.22, 0]} rotation={[0, 0, -side*0.49]}>
      <Box p={[0, 0, 0]} s={[1.7, 0.17, 2.35]} c="#aa6140"/>
      <Box p={[0, 0.1, 0]} s={[1.65, 0.055, 2.27]} c="#c37b4c"/>
      <Box p={[0, 0.15, 0.2]} s={[1.5, 0.018, 0.018]} c="#e5bc83"/>
    </group>)}
    <Box p={[0.8, 2.52, -0.5]} s={[0.38, 0.85, 0.4]} c="#775349"/>
    <Box p={[0.8, 2.95, -0.5]} s={[0.48, 0.12, 0.5]} c="#b38a65"/>
    <group position={[0, 1.8, 1.16]}>
      {Array.from({length: 11}, (_, i) => <Ball key={i} p={[-1.25+i*0.25, -0.09*Math.sin(i/10*Math.PI), 0]} r={0.055} c="#ffc56b" glow={2}/>)}
    </group>
    <Box p={[0, 0.12, 1.28]} s={[1.1, 0.13, 0.55]} c="#b3a093"/>
    {[-1,1].map(side=><group key={'planter'+side}>
      <Box p={[side*.97,.22,1.18]} s={[.42,.25,.30]} c="#b56e53"/>
      <Oval p={[side*.97,.40,1.18]} s={[.23,.15,.18]} c="#3f8053"/>
      <Blossom p={[side*.97,.51,1.18]} color={side<0?'#e6a19a':'#f2d78c'} size={.75}/>
    </group>)}
    <Glow p={[0.58,1.15,1.17]} size={1.2}/>
    <Ball p={[.93,2.61,.84]} r={.06} c={sign} glow={.2}/>
  </group>
}
function Instances({ geometry, color, transforms, flat = false }: {
  geometry: THREE.BufferGeometry; color: string; transforms: {p:[number,number,number]; s:[number,number,number]; r?:number}[]; flat?:boolean
}) {
  const ref=useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    if (!ref.current) return
    const dummy=new THREE.Object3D()
    transforms.forEach(({p,s,r},i) => {
      dummy.position.set(...p); dummy.scale.set(...s); dummy.rotation.y=r || 0
      dummy.updateMatrix(); ref.current!.setMatrixAt(i,dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate=true
  },[transforms])
  useEffect(() => () => geometry.dispose(),[geometry])
  return <instancedMesh ref={ref} args={[geometry,undefined,transforms.length]} castShadow receiveShadow>
    <meshStandardMaterial color={color} flatShading={flat}/>
  </instancedMesh>
}
const Forest = memo(function Forest() {
  const trees=useMemo(() => [
    ...Array.from({length:9},(_,i) => ({x:-5.5+i*1.375,z:-3.65-rand(i+30)*.3,s:0.48+rand(i+18)*.36})),
    {x:-6.7,z:-.25,s:.68},{x:6.7,z:-.15,s:.72},{x:-6.2,z:2.5,s:.64},{x:6.2,z:2.6,s:.67}
  ],[])
  const geometries=useMemo(() => ({
    trunk:new THREE.CylinderGeometry(0.14,0.23,1,7),
    tiers:[0,1,2].map(i => new THREE.ConeGeometry(0.92-i*0.17,1.12-i*0.1,9)),
    caps:[0,1,2].map(i => new THREE.ConeGeometry(0.72-i*0.14,0.7-i*0.07,9))
  }),[])
  const transform=(y:number) => trees.map(t => ({p:[t.x,0.085+(y-0.12)*t.s,t.z] as [number,number,number],s:[t.s,t.s,t.s] as [number,number,number]}))
  const palms=useMemo(()=>[
    {x:-6,z:-1.2,s:.72},{x:6,z:-1.2,s:.72},{x:-5.6,z:2.1,s:.58},{x:5.6,z:2.1,s:.58}
  ],[])
  return <>
    <Instances geometry={geometries.trunk} color="#674736" transforms={trees.map(t=>({p:[t.x,.44,t.z] as [number,number,number],s:[t.s,t.s,t.s] as [number,number,number]}))}/>
    {[0,1,2].map(i => <Instances key={'tier'+i} geometry={geometries.tiers[i]} color={['#17483d','#205344','#28604d'][i]} transforms={transform(.68+i*.52)} flat/>)}
    {[0,1,2].map(i => <Instances key={'cap'+i} geometry={geometries.caps[i]} color={['#347454','#47885d','#78aa68'][i]} transforms={transform(.89+i*.52)} flat/>)}
    {palms.map((p,index)=><group key={'palm'+index} position={[p.x,.07,p.z]} scale={p.s}>
      <mesh position={[0,1.95,0]} castShadow><cylinderGeometry args={[.19,.29,3.9,9]}/><meshStandardMaterial color="#906242" roughness={1}/></mesh>
      {Array.from({length:9},(_,j)=>{
        const a=j/9*Math.PI*2, lean=.5+(j%3)*.16
        const points=[new THREE.Vector3(0,3.62,0),new THREE.Vector3(Math.cos(a)*.75,3.92,Math.sin(a)*.75),new THREE.Vector3(Math.cos(a)*1.8,3.55-lean,Math.sin(a)*1.8),new THREE.Vector3(Math.cos(a)*2.8,2.78-lean,Math.sin(a)*2.8)]
        const curve=new THREE.CatmullRomCurve3(points),verts:number[]=[],n=18
        for(let i=0;i<=n;i++){const t=i/n,q=curve.getPoint(t),w=Math.sin(Math.PI*t)*.24;verts.push(q.x-Math.sin(a)*w,q.y-w*.16,q.z+Math.cos(a)*w,q.x+Math.sin(a)*w,q.y+w*.16,q.z-Math.cos(a)*w)}
        const index:number[]=[];for(let i=0;i<n;i++)index.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(index);g.computeVertexNormals()
        return <mesh key={j} geometry={g} castShadow><meshStandardMaterial color={j%3===0?'#4c8957':'#397a4c'} side={THREE.DoubleSide} roughness={.94}/></mesh>
      })}
      <Ball p={[-.16,3.52,.06]} r={.14} c="#8e5536"/><Ball p={[.16,3.53,-.05]} r={.14} c="#8e5536"/>
    </group>)}
    {[[-6.4,3.5,.80],[-5.4,4.8,.60],[-4.4,4.6,.52],[4.7,4.8,.56],[5.8,4,.76],[6.5,2.8,.52]].map(([x,z,size],i)=>{
      const bloom=['#e5a19a','#f0d27e','#f1e7d0'][i%3]
      return <group key={'garden'+i} position={[x,0,z]} scale={size}>
        <Oval p={[0,.25,0]} s={[.42,.23,.31]} c="#37764f"/>
        <Oval p={[-.22,.29,.05]} s={[.24,.18,.24]} c="#438157"/>
        <Blossom p={[-.12,.46,.07]} color={bloom} size={.82}/>
        <Blossom p={[.19,.43,-.02]} color={i%2?'#e5a19a':'#f0d27e'} size={.70}/>
      </group>
    })}
  </>
})
function Contact({ x,z, sx,sz }: { x:number; z:number; sx:number; sz:number }) {
  return <mesh position={[x,0.092,z]} rotation={[-Math.PI/2,0,0]} scale={[sx,sz,1]}>
    <circleGeometry args={[1,32]}/><meshBasicMaterial color="#314758" transparent opacity={0.19} depthWrite={false}/>
  </mesh>
}
function PavingPath({from,to,bend=0,steps=15}:{from:[number,number];to:[number,number];bend?:number;steps?:number}) {
  return <group>{Array.from({length:steps},(_,i)=>{
    const t=(i+.5)/steps,curve=Math.sin(Math.PI*t)*bend
    const x=from[0]+(to[0]-from[0])*t+curve,z=from[1]+(to[1]-from[1])*t-curve*.32
    const angle=Math.atan2(to[0]-from[0],to[1]-from[1])
    const width=.32+rand(i+steps)*.08,length=.25+rand(i+steps*2)*.08
    return <Box key={i} p={[x,.115,z]} s={[width,.055,length]} rot={[0,angle,0]} c={i%4===0?'#dac5a4':'#bda98a'}/>
  })}</group>
}
function Present({ p, color, size = 1 }: { p: [number, number, number]; color: string; size?: number }) {
  return <group position={p} scale={size}>
    <Box p={[0, 0.28, 0]} s={[0.65, 0.55, 0.6]} c={color}/>
    <Box p={[0, 0.55, 0]} s={[0.72, 0.12, 0.66]} c={color}/>
    <Box p={[0, 0.31, 0]} s={[0.12, 0.61, 0.68]} c={gold}/>
    <Box p={[0, 0.62, 0]} s={[0.73, 0.04, 0.12]} c={gold}/>
    {[-1,1].map(side=><mesh key={side} position={[side*.12,.72,.03]} rotation={[0,0,side*.42]}>
      <torusGeometry args={[.105,.028,8,20]}/><meshStandardMaterial color="#efd083" metalness={.45} roughness={.32}/>
    </mesh>)}
    <Ball p={[0,.72,.055]} r={.065} c="#efd083"/>
  </group>
}
function Star({ y }: { y: number }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape()
    for (let i=0;i<10;i++) {
      const a = Math.PI/2+i*Math.PI/5, r = i%2 ? 0.19 : 0.43
      const x = Math.cos(a)*r, y = Math.sin(a)*r
      if (!i) s.moveTo(x,y); else s.lineTo(x,y)
    }
    s.closePath(); return s
  }, [])
  return <mesh position={[0,y,0]}><extrudeGeometry args={[shape,{depth:0.1,bevelEnabled:true,bevelSize:0.035,bevelThickness:0.035,bevelSegments:2}]}/>
    <meshStandardMaterial color={gold} emissive="#ffb83e" emissiveIntensity={2}/></mesh>
}
function Tree({ color, lights, decorated, ornaments, onOrnament }: Pick<SceneProps, 'color' | 'lights' | 'decorated' | 'ornaments' | 'onOrnament'>) {
  const lamp=useRef<THREE.PointLight>(null)
  useFrame(({clock}) => { if (lamp.current) lamp.current.intensity=4+Math.sin(clock.elapsedTime*1.5)*0.35 })
  const garlands = useMemo(() => Array.from({length:5},(_,tier) => {
    const r=(1.48-tier*0.245)*0.79
    const points=Array.from({length:49},(_,i) => {
      const a=i/48*Math.PI*2
      return new THREE.Vector3(Math.cos(a)*r,1.25+tier*0.76-0.42+Math.sin(a*4)*0.035,Math.sin(a)*r)
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),64,0.016,5,false)
  }), [])
  useEffect(() => () => garlands.forEach(g => g.dispose()),[garlands])
  return <group position={[1.5, 0.05, 0]}>
    <mesh position={[0,0.22,0]}><cylinderGeometry args={[1.45,1.55,0.4,32]}/><meshStandardMaterial color="#5e4030"/></mesh>
    <Box p={[0,0.55,0]} s={[0.38,0.8,0.38]} c={wood}/>
    {Array.from({length: 5}, (_, i) => {
      const y = 1.25+i*0.76, r = 1.48-i*0.245
      return <group key={i} position={[0,y,0]}>
        <mesh castShadow receiveShadow><coneGeometry args={[r,1.65-i*0.09,13]}/>
          <meshStandardMaterial color={['#164333','#1a4b39','#20523d','#285d45','#32654b'][i]} flatShading/></mesh>
        <mesh position={[0,0.37,0]}><coneGeometry args={[r*0.57,0.85-i*0.05,13]}/><meshStandardMaterial color="#73a16d" flatShading/></mesh>
        {Array.from({length: 13-i}, (_, j) => {
          const a = j/(13-i)*Math.PI*2+i*0.7, rr = r*0.88
          return <Ball key={j} p={[Math.cos(a)*rr, -0.42+0.07*Math.sin(a*3), Math.sin(a)*rr]} r={0.067} c="#ffd078" glow={lights ? 2 : 0}/>
        })}
        {Array.from({length: 6-i}, (_, j) => {
          const a = j/(6-i)*Math.PI*2+i*1.8
          return <Ball key={j} p={[Math.cos(a)*r*0.72, -0.19, Math.sin(a)*r*0.72]} r={0.12} c={decorated && j===0 ? color : ['#b53742','#d8ad59','#78b8c2'][j%3]}/>
        })}
      </group>
    })}
    {garlands.map((g,i) => <mesh key={i} geometry={g}><meshStandardMaterial color="#c89c50" emissive="#b77e26" emissiveIntensity={lights ? 0.7 : 0} metalness={0.55}/></mesh>)}
    {ornaments.map((c,i) => {
      const a=0.7+i*2.4, y=1.05+(i%5)*0.72, r=1.37-(y-1)*0.245
      return <group key={i} onClick={e => { e.stopPropagation(); if(e.delta<6) onOrnament() }}>
        <Ball p={[Math.cos(a)*r,y,Math.sin(a)*r]} r={0.17} c={c} glow={0.25}/>
      </group>
    })}
    <Star y={5.23}/>
    {lights && <pointLight ref={lamp} position={[0,2.4,1.7]} color="#ffb453" intensity={4} distance={5}/>}
    {lights && <Glow p={[0,5.23,0.1]} size={1.35}/>}
  </group>
}
function SummerLights({ reduced }: { reduced: boolean }) {
  const ref = useRef<THREE.Points>(null)
  const count = useMemo(() => typeof window !== 'undefined' && window.innerWidth < 700 ? 72 : 150, [])
  const coords = useMemo(() => Float32Array.from({length: count*3}, (_,i) =>
    i%3===0 ? (rand(i+1)-0.5)*24 : i%3===1 ? 1.1+rand(i+1)*7 : (rand(i+1)-0.5)*15), [count])
  const base=useMemo(()=>coords.slice(),[coords])
  const elapsed=useRef(0)
  useFrame((state,dt) => {
    if (!ref.current || reduced) return
    elapsed.current+=dt
    if(elapsed.current<1/30)return
    elapsed.current=0
    const attr = ref.current.geometry.attributes.position
    for (let i=0;i<count;i++) {
      const t=state.clock.elapsedTime+i*.17
      attr.setXYZ(i,base[i*3]+Math.sin(t*.32)*.16,base[i*3+1]+Math.sin(t*.72)*.11,base[i*3+2])
    }
    attr.needsUpdate = true
  })
  return <points ref={ref}><bufferGeometry><bufferAttribute attach="attributes-position" args={[coords,3]}/></bufferGeometry>
    <pointsMaterial color="#ffca73" size={0.055} transparent opacity={0.58} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending}/></points>
}
function Smoke({ at, reduced }: { at: [number,number,number]; reduced: boolean }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({clock}) => {
    if (!ref.current || reduced) return
    ref.current.children.forEach((o,i) => {
      const t = (clock.elapsedTime*0.13+i/5)%1
      o.position.set(t*0.65, t*1.3, 0)
      o.scale.setScalar(0.08+t*0.19)
    })
  })
  return <group ref={ref} position={at}>{Array.from({length:5},(_,i) =>
    <mesh key={i} scale={0.12}><sphereGeometry args={[1,8,8]}/><meshStandardMaterial color="#aebfc7" transparent opacity={0.19} depthWrite={false}/></mesh>)}</group>
}
function Train({ reduced }: { reduced: boolean }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({clock}) => { if (ref.current && !reduced) ref.current.position.x = Math.sin(clock.elapsedTime*0.12)*2.7 })
  return <group ref={ref} position={[0,0.24,-5.52]}>
    <group>
      <Box p={[-.06,.25,0]} s={[.95,.37,.45]} c="#a54342"/>
      <mesh position={[-.16,.48,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.22,.22,.58,16]}/><meshStandardMaterial color="#32664f"/></mesh>
      <Box p={[-.39,.65,0]} s={[.18,.24,.18]} c="#ad5843"/>
      <mesh position={[-.39,.80,0]}><cylinderGeometry args={[.10,.12,.08,12]}/><meshStandardMaterial color="#dfbb78"/></mesh>
      <Box p={[.28,.52,0]} s={[.44,.55,.43]} c="#28634e"/>
      <Box p={[.28,.81,0]} s={[.51,.08,.5]} c="#d6b175"/>
      <Box p={[.28,.53,.225]} s={[.22,.20,.025]} c="#ffd28a" glow={.7}/>
      {[-.34,.34].map(x=>[-.22,.22].map(z=><Ball key={x+','+z} p={[x,.12,z]} r={.12} c="#30353a"/>))}
      <Ball p={[-.55,.37,.12]} r={.075} c="#ffcf78" glow={1.3}/>
    </group>
    {[[1.15,'#d7a957'],[2.15,'#a94b49']].map(([x,color])=><group key={String(x)} position={[Number(x),0,0]}>
      <Box p={[0,.32,0]} s={[.78,.46,.43]} c={String(color)}/>
      <Box p={[0,.56,0]} s={[.82,.065,.47]} c="#d8b779"/>
      {[-.25,.25].map(wx=>[-.22,.22].map(z=><Ball key={wx+','+z} p={[wx,.12,z]} r={.115} c="#30353a"/>))}
      {[-.22,.22].map(z=><Box key={z} p={[0,.38,z]} s={[.43,.22,.025]} c="#f4cf8e" glow={.12}/>)}
    </group>)}
  </group>
}
function TouchSparkles({ reduced }: { reduced: boolean }) {
  const ref = useRef<THREE.Points>(null)
  const burst = useRef({time:-10, origin:new THREE.Vector3()})
  const coords = useMemo(() => new Float32Array(48*3),[])
  const velocities = useMemo(() => Array.from({length:48},(_,i) =>
    new THREE.Vector3((rand(i+1)-0.5)*2,0.6+rand(i+9)*1.8,(rand(i+33)-0.5)*2)),[])
  useEffect(() => {
    const listener = (e: Event) => {
      const point=(e as CustomEvent<THREE.Vector3>).detail
      if (ref.current && !reduced) { burst.current.time=0; burst.current.origin.copy(point) }
    }
    window.addEventListener('wonderland-sparkle',listener)
    return () => window.removeEventListener('wonderland-sparkle',listener)
  },[reduced])
  useFrame((_,dt) => {
    if (!ref.current) return
    const b=burst.current
    b.time+=dt
    ref.current.visible=b.time<0.85
    if (!ref.current.visible) return
    const attr=ref.current.geometry.attributes.position
    velocities.forEach((v,i) => attr.setXYZ(i,b.origin.x+v.x*b.time,b.origin.y+v.y*b.time-1.1*b.time*b.time,b.origin.z+v.z*b.time))
    attr.needsUpdate=true
    ;(ref.current.material as THREE.PointsMaterial).opacity=1-b.time/0.85
  })
  return <points ref={ref} visible={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[coords,3]}/></bufferGeometry>
    <pointsMaterial color="#ffd17c" size={0.09} transparent depthWrite={false} blending={THREE.AdditiveBlending}/></points>
}
function CameraRig({ focus, reduced }: Pick<SceneProps,'focus'|'reduced'>) {
  const controls = useRef<OrbitControlsImpl>(null)
  const { camera, size } = useThree()
  const destination = useRef(new THREE.Vector3())
  const target = useRef(new THREE.Vector3())
  const moving = useRef(false)
  useEffect(() => {
    const p = positions[focus.place]
    target.current.set(...p)
    const aspect = size.width / size.height
    const mobile=size.width<700
    if(focus.place==='home'&&mobile)target.current.set(1.1,1.8,1)
    else if(focus.place==='home'&&size.width>850)target.current.x=-2.6
    const distance=focus.place==='home'?(mobile?Math.max(15,11/Math.max(aspect,.52)):22):10
    destination.current.copy(target.current).add(new THREE.Vector3(0.44,0.38,1).normalize().multiplyScalar(distance))
    moving.current = true
  }, [focus, size.width, size.height])
  useFrame(() => {
    if (!controls.current || !moving.current) return
    const a = reduced ? 1 : 0.075
    camera.position.lerp(destination.current,a)
    controls.current.target.lerp(target.current,a)
    controls.current.update()
    if (camera.position.distanceTo(destination.current)<0.02) moving.current=false
  })
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!controls.current || /INPUT|TEXTAREA|BUTTON/.test((e.target as HTMLElement)?.tagName || '') || document.querySelector('[role="dialog"]')) return
      const directions: Record<string, [number, number]> = {
        ArrowLeft: [-1,0], a: [-1,0], ArrowRight: [1,0], d: [1,0],
        ArrowUp: [0,-1], w: [0,-1], ArrowDown: [0,1], s: [0,1],
      }
      const d = directions[e.key]
      if (!d) return
      e.preventDefault()
      moving.current = false
      const t = controls.current.target
      const x = THREE.MathUtils.clamp(t.x+d[0]*0.3,-6,6)
      const z = THREE.MathUtils.clamp(t.z+d[1]*0.3,-4,4)
      camera.position.x += x-t.x; camera.position.z += z-t.z
      t.x=x; t.z=z; controls.current.update()
    }
    window.addEventListener('keydown',key)
    return () => window.removeEventListener('keydown',key)
  }, [camera])
  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.08}
    enablePan={false} minDistance={6} maxDistance={28} minPolarAngle={0.35} maxPolarAngle={Math.PI/2.12}
    onStart={() => { moving.current=false }}/>
}
function World(props: SceneProps) {
  const { onSelect, onHover, reduced, unlocked } = props
  return <>
    <ambientLight intensity={1.2} color="#fff0d7"/>
    <hemisphereLight args={['#f0cfad','#446444',1.25]}/>
    <directionalLight position={[3,12,7]} intensity={2.0} color="#ffe3bb" castShadow shadow-mapSize={[1024,1024]}
      shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0005}/>
    <pointLight position={[0,5,-2]} intensity={11} color="#ffb870" distance={14}/>
    <group onPointerDown={e => window.dispatchEvent(new CustomEvent('wonderland-sparkle',{detail:e.point.clone()}))}>
      <group scale={[9.25,1,6.85]}>
        <mesh position={[0,-0.43,0]} receiveShadow><cylinderGeometry args={[1,1,0.53,64]}/><meshStandardMaterial color="#49362e"/></mesh>
        <mesh position={[0,-0.19,0]}><cylinderGeometry args={[1.004,1.004,0.06,64]}/><meshStandardMaterial color={gold} metalness={0.55}/></mesh>
        <mesh position={[0,-0.04,0]} receiveShadow><cylinderGeometry args={[0.995,1,0.25,64]}/><meshStandardMaterial color="#4a6f4e"/></mesh>
      </group>
      <PavingPath from={[-1.8,1.7]} to={[-5.2,-1.3]} bend={-.25}/>
      <PavingPath from={[3.1,1.2]} to={[5.5,-2.2]} bend={.36}/>
      <PavingPath from={[.7,-1.7]} to={[-1.4,-3.55]} bend={-.25} steps={11}/>
      <PavingPath from={[-.15,3.5]} to={[0,5.1]} bend={.12} steps={8}/>
      <Forest/>
      <Hit id="workshop" onSelect={onSelect} onHover={onHover}><House at={[-5.2,0.06,-1.3]} tint="#8b493b" sign={gold}/></Hit>
      <Hit id="future" onSelect={onSelect} onHover={onHover}><House at={[5.5,0.06,-2.2]} tint="#35634c" sign="#efd189"/></Hit>
      <Smoke at={[-4.4,3.1,-1.8]} reduced={reduced}/><Smoke at={[6.3,3.1,-2.7]} reduced={reduced}/>
      {[[-3.8,.9],[-2.9,3.4],[3.2,-1.4],[6,.3]].map(([x,z],i) => <Lamp key={i} x={x} z={z}/>)}
      <Capybara reduced={reduced}/>
      {Array.from({length:12},(_,i) => {
        const a=i/12*Math.PI*2
        return <mesh key={i} position={[Math.cos(a)*8.75,0.08,Math.sin(a)*6.35]} scale={[0.45+rand(i)*0.4,0.08+rand(i+9)*0.07,0.4]}>
          <sphereGeometry args={[1,12,8]}/><meshStandardMaterial color={i%3===0?"#64845c":"#a28a65"}/></mesh>
      })}
      <Hit id="station" onSelect={onSelect} onHover={onHover}>
        <group position={[-1.4,0.06,-3.55]} scale={0.65}><House at={[0,0,0]} tint="#75513d" sign="#d9b46b"/></group>
        {Array.from({length:21},(_,i)=><Box key={'sleeper'+i} p={[-4.5+i*.45,.105,-5.52]} s={[.13,.045,.7]} c="#72553d"/>)}
        {[-.22,.22].map(z => <Box key={z} p={[0,.15,-5.52+z]} s={[9.4,.055,.055]} c="#85827a"/>)}
        <Train reduced={reduced}/>
      </Hit>
      <Hit id="tree" onSelect={onSelect}><Tree color={props.color} lights={props.lights} decorated={props.decorated}
        ornaments={props.ornaments} onOrnament={props.onOrnament}/></Hit>
      <Hit id="guide" onSelect={onSelect} onHover={onHover}><Snowman reduced={reduced}/></Hit>
      <Hit id="ana" onSelect={onSelect} onHover={onHover}><Couple person="ana" reduced={reduced}/></Hit>
      <Hit id="pedro" onSelect={onSelect} onHover={onHover}><Couple person="pedro" reduced={reduced}/></Hit>
      <Hit id="bouquet" onSelect={onSelect} onHover={onHover}><Present p={[2.75,0.13,2.85]} color="#a94450" size={.84}/></Hit>
      <Hit id="ring" onSelect={onSelect} onHover={onHover}><Present p={[4.05,0.13,2.85]} color="#28564a" size={.78}/></Hit>
      <Hit id="heart" onSelect={onSelect} onHover={onHover}><Present p={[3.4,0.13,3.55]} color="#9d2539" size={.88}/></Hit>
      {unlocked && <Hit id="final" onSelect={onSelect}><pointLight position={[0,1.5,4.8]} color="#ffc657" intensity={10} distance={4}/>
        <Present p={[0,0.13,4.8]} color="#c79738" size={1.12}/></Hit>}
    </group>
    <SummerLights reduced={reduced}/><TouchSparkles reduced={reduced}/><CameraRig focus={props.focus} reduced={reduced}/>
  </>
}
export function VillageScene(props: SceneProps) {
  const mobile=typeof window!=='undefined'&&window.innerWidth<700
  const low=mobile||(typeof navigator!=='undefined'&&navigator.hardwareConcurrency<=4)
  return <Canvas shadows={!low} dpr={[1, low ? 1.15 : 1.5]}
    camera={{position:[8,8,20], fov:40, near:0.1, far:100}}
    gl={{antialias:!low, alpha:true, powerPreference:low?'low-power':'high-performance'}}
    onCreated={({gl}) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure=1.12 }}>
    <World {...props}/>
  </Canvas>
}

function Flame() {
  const ref=useRef<THREE.Group>(null)
  useFrame(({clock}) => {
    if (!ref.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    ref.current.children.forEach((o,i) => { o.scale.y=0.85+Math.sin(clock.elapsedTime*8+i*2)*0.14 })
  })
  return <group ref={ref} position={[-0.75,0.38,0.4]}>
    {[-0.23,0,0.23].map((x,i) => <mesh key={i} position={[x,0,0]}>
      <coneGeometry args={[0.14,0.46+(i===1 ? 0.22 : 0),9]}/>
      <meshStandardMaterial color="#ffb348" emissive="#ff681b" emissiveIntensity={3}/>
    </mesh>)}
    <pointLight color="#ff9b40" intensity={4} distance={5} position={[0,0.15,0.3]}/>
  </group>
}
export function CabinInterior({variant='ana',lit=true,computerOn=false}:{variant?:'ana'|'pedro'|'future';lit?:boolean;computerOn?:boolean}) {
  const ana=variant==='ana',pedro=variant==='pedro'
  return <div className="interior-view" aria-hidden="true"><Canvas dpr={1} camera={{position:[2.7,2.1,4.5],fov:42}}>
    <color attach="background" args={['#302621']}/>
    <ambientLight intensity={lit?1.25:.48} color="#ffcf9a"/>
    <directionalLight position={[1,4,3]} intensity={1.6} color="#ffe1ad"/>
    <Box p={[0,-0.12,0]} s={[5,0.2,4]} c="#65432e"/>
    <Box p={[0,1.25,-1.5]} s={[5,2.7,0.18]} c="#79513a"/>
    <Box p={[-2.45,1.25,0]} s={[0.18,2.7,3]} c="#5e402e"/>
    {Array.from({length:9},(_,i) => <Box key={i} p={[0,0.1+i*0.3,-1.4]} s={[4.9,0.018,0.03]} c="#563726"/>)}
    {Array.from({length:10},(_,i) => <Box key={i} p={[-2.2+i*0.48,0,0]} s={[0.015,0.015,3.8]} c="#493226"/>)}
    <Box p={[-0.75,0.62,-1.05]} s={[1.6,1.2,0.6]} c="#897665"/>
    <Box p={[-0.75,0.55,-0.72]} s={[0.96,0.8,0.09]} c="#30241d"/>
    <Box p={[-0.75,1.26,-0.99]} s={[1.85,0.16,0.77]} c="#573624"/>
    <group position={[0,0,-1.15]}><Flame/></group>
    <Box p={[-0.75,1.69,-1.32]} s={[0.72,0.59,0.13]} c="#c39b52"/>
    <Box p={[-0.75,1.69,-1.24]} s={[0.57,0.44,0.04]} c="#769290"/>
    <Ball p={[-0.75,1.72,-1.2]} r={0.09} c="#eed3a1" glow={0.5}/>
    <Box p={[0.95,1.6,-1.31]} s={[1.25,1.15,0.16]} c="#422c1e"/>
    <Box p={[0.95,1.6,-1.2]} s={[1.03,0.94,0.08]} c="#577386" glow={0.15}/>
    <Box p={[0.95,1.6,-1.14]} s={[0.055,0.96,0.06]} c="#4e3525"/>
    <Box p={[0.95,1.6,-1.14]} s={[1.05,0.055,0.06]} c="#4e3525"/>
    <mesh position={[0,0.02,0.2]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1,40]}/>
      <meshStandardMaterial color="#83363a"/></mesh>
    <RoundedBox position={[.65,.50,.20]} args={[1.34,.48,.68]} radius={.12} smoothness={4} castShadow>
      <meshStandardMaterial color={pedro?'#344350':'#735848'} roughness={.72}/>
    </RoundedBox>
    <RoundedBox position={[.65,.87,-.08]} args={[1.32,.46,.25]} radius={.10} smoothness={4} castShadow>
      <meshStandardMaterial color={pedro?'#36465b':'#91705c'} roughness={.72}/>
    </RoundedBox>
    {[-1,1].map(side=><RoundedBox key={side} position={[.65+side*.60,.68,.18]} args={[.22,.50,.70]} radius={.09} smoothness={4} castShadow>
      <meshStandardMaterial color={pedro?'#354557':'#80614f'} roughness={.72}/>
    </RoundedBox>)}
    {[-.10,.65].map((x,i)=><RoundedBox key={i} position={[x,.68,.50]} args={[.42,.22,.075]} radius={.07} smoothness={4}>
      <meshStandardMaterial color={pedro?'#739391':'#c18a6b'} roughness={.78}/>
    </RoundedBox>)}
    <mesh position={[.72,.37,-.35]}><cylinderGeometry args={[.28,.22,.48,18]}/><meshStandardMaterial color="#b27655"/></mesh>
    <Oval p={[.72,.62,-.35]} s={[.29,.075,.29]} c="#d2956c"/>
    {[[.72,1.03,-.35], [.45,1.13,-.35], [.98,1.18,-.35], [.58,1.46,-.35], [.85,1.50,-.35]].map(([x,y,z],i)=><group key={i}>
      <Rod a={[.72,.60,-.35]} b={[x,y,z]} radius={.023} color="#54764c"/>
      <Oval p={[x,y,z]} s={[.10,.24,.055]} rot={[0,0,(i%2?1:-1)*.48]} c={i%2?'#54835a':'#679466'}/>
    </group>)}
    {pedro&&<>
      <Box p={[-.15,.84,.55]} s={[1.1,.12,.75]} c="#72533b"/>
      <Box p={[-.13,1.22,.3]} s={[.73,.58,.07]} c="#272f38"/>
      <Box p={[-.13,1.22,.345]} s={[.63,.45,.03]} c={computerOn?'#91b7ad':'#19222a'} glow={computerOn?1.15:0}/>
      <Box p={[-1.05,.62,.52]} s={[.35,.45,.45]} c="#a96747"/><Box p={[-1.05,.91,.52]} s={[.43,.1,.5]} c="#ac744e"/>
      {[-.62,-.45,-.28].map((x,i)=><Box key={x} p={[x,.95,.33]} s={[.14,.2+(i%2)*.1,.17]} c={i%2?'#355c73':'#7b6040'}/>)}
      <Box p={[-1.05,1.26,-.18]} s={[.16,.16,.16]} c="#cf6448" glow={lit?1:0}/>
    </>}
    {ana&&<group position={[1.62,1.58,-.08]}><Ball p={[0,0,0]} r={.09} c="#d8ad59"/><Ball p={[.15,.04,0]} r={.055} c="#efd59c"/></group>}
    {variant==='future'&&<>
      <Box p={[-.90,.47,.48]} s={[1.48,.14,.78]} c="#9a6948"/>
      {[-1.48,-.32].map(x=>[-.73,1.33].map(z=><Box key={x+','+z} p={[x,.24,z*.54]} s={[.09,.42,.09]} c="#684632"/>))}
      <mesh position={[-1.18,.63,.39]}><cylinderGeometry args={[.10,.11,.20,14]}/><meshStandardMaterial color="#efe1c5"/></mesh>
      <mesh position={[-.70,.63,.40]}><cylinderGeometry args={[.10,.11,.20,14]}/><meshStandardMaterial color="#cf7c6a"/></mesh>
      <Box p={[1.66,1.86,-1.37]} s={[.68,.77,.12]} c="#bd9a68"/>
      <Box p={[1.66,1.86,-1.29]} s={[.52,.61,.04]} c="#547a68"/>
      <Oval p={[1.66,1.85,-1.24]} s={[.16,.20,.04]} c="#f0d89a"/>
    </>}
  </Canvas></div>
}
function PresentBloom({kind}:{kind:'bouquet'|'ring'|'heart'}) {
  const heart=useRef<THREE.Mesh>(null),ring=useRef<THREE.Group>(null)
  useFrame(({clock})=>{
    if(heart.current){const s=1+Math.sin(clock.elapsedTime*2.2)*.065;heart.current.scale.set(s,s,s)}
    if(ring.current)ring.current.rotation.z=Math.sin(clock.elapsedTime*.6)*.08
  })
  const outline=useMemo(()=>{
    const s=new THREE.Shape();s.moveTo(0,-.58);s.bezierCurveTo(-.2,-.38,-.77,-.06,-.77,.34);s.bezierCurveTo(-.77,.81,-.1,.76,0,.36);s.bezierCurveTo(.13,.76,.77,.81,.77,.34);s.bezierCurveTo(.77,-.06,.2,-.38,0,-.58);return s
  },[])
  return <>
    <ambientLight intensity={1.25}/><pointLight position={[1,2,3]} intensity={6} color="#f4c579" distance={8}/>
    {kind==='heart'&&<mesh ref={heart} position={[0,.2,.2]}><extrudeGeometry args={[outline,{depth:.24,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:.08,bevelThickness:.06}]}/>
      <meshPhysicalMaterial color="#c5344c" roughness={.22} metalness={.08} clearcoat={.9} clearcoatRoughness={.18} emissive="#47121b" emissiveIntensity={.2}/></mesh>}
    {kind==='ring'&&<group ref={ring} position={[0,.08,0]} rotation={[.35,0,.12]}>
      <mesh><torusGeometry args={[.73,.14,18,72]}/><meshPhysicalMaterial color="#e6bd62" metalness={.9} roughness={.15} clearcoat={1}/></mesh>
      <mesh position={[0,.89,0]}><octahedronGeometry args={[.26,1]}/><meshPhysicalMaterial color="#fff1cc" metalness={.3} roughness={.08} transmission={.28}/></mesh>
      {[.18,0,-.18].map((x,i)=><mesh key={i} position={[x,.56,0]}><octahedronGeometry args={[.12,0]}/><meshStandardMaterial color="#dcae59" metalness={.8}/></mesh>)}
    </group>}
    {kind==='bouquet'&&<group position={[0,-.45,0]} rotation={[.05,0,0]} scale={1.15}>
      <mesh position={[0,.53,0]}><cylinderGeometry args={[.62,.30,.98,16,1,true]}/><meshStandardMaterial color="#e8c9a9" side={THREE.DoubleSide} roughness={.64}/></mesh>
      <mesh position={[0,.53,.006]}><cylinderGeometry args={[.57,.275,.98,16,1,true]}/><meshStandardMaterial color="#c76d70" side={THREE.DoubleSide} roughness={.64}/></mesh>
      {[-.34,-.17,0,.17,.34].map((x,i)=><Rod key={i} a={[x*.45,.13,.01]} b={[x,.99-i%2*.06,.035]} radius={.019} color="#3b7954"/>)}
      {[-.42,-.21,0,.21,.42].map((x,i)=><Oval key={i} p={[x*.72,.48+(i%2)*.13,.17]} s={[.14,.055,.055]} rot={[0,0,-.55+x]} c="#4b8b5c"/>)}
      {[-.40,-.20,0,.20,.40].map((x,i)=><FlowerHead key={i} p={[x,1.09+(i===2?.18:i%2*.08),.09]} color={['#d95970','#eda0a1','#ef7180','#d95970','#f1bd70'][i]} size={i===2?.90:.78}/>)}
      <Box p={[0,.21,.58]} s={[.38,.045,.025]} c="#dab66d"/>
      <Box p={[0,.36,.58]} s={[.05,.25,.025]} c="#dab66d"/>
      <Ball p={[0,.36,.60]} r={.052} c="#e7c777"/>
    </group>}
  </>
}
export function GiftReveal({kind}:{kind:'bouquet'|'ring'|'heart'}) {
  return <div className={'gift-model gift-model-'+kind}><Canvas dpr={[1,1.4]} camera={{position:[0,0.3,4.7],fov:35}} gl={{alpha:true,antialias:true,powerPreference:'low-power'}}>
    <PresentBloom kind={kind}/>
  </Canvas><div className="gift-stars" aria-hidden="true">✦　·　✧　·　✦</div></div>
}
function OpeningGift() {
  const lid=useRef<THREE.Group>(null)
  useFrame(({clock}) => {
    if (!lid.current) return
    const t=Math.min(1,Math.max(0,(clock.elapsedTime-0.45)/1.15))
    const ease=1-Math.pow(1-t,3)
    lid.current.position.set(ease*0.65,ease*1.7,0)
    lid.current.rotation.z=-ease*0.42
  })
  return <group position={[0,-0.5,0]} rotation={[0,0.25,0]}>
    <Box p={[0,0.5,0]} s={[1.15,1,1.1]} c="#c39334"/>
    <Box p={[0,0.5,0]} s={[0.18,1.03,1.12]} c="#f2d485"/>
    <group ref={lid}>
      <Box p={[0,1,0]} s={[1.25,0.19,1.2]} c="#dfb14b"/>
      <Box p={[0,1.11,0]} s={[0.18,0.06,1.23]} c="#f6d895"/>
      {[-1,1].map(s => <mesh key={s} position={[s*0.19,1.25,0]} rotation={[0,0,s*0.4]}>
        <torusGeometry args={[0.17,0.055,8,18]}/><meshStandardMaterial color="#f1cf79" metalness={0.55}/></mesh>)}
    </group>
    <pointLight position={[0,1.3,0.5]} color="#ffd26c" intensity={7} distance={5}/>
  </group>
}
export function FinalGift() {
  return <div className="final-gift-view" aria-hidden="true"><Canvas dpr={1} camera={{position:[2.7,2.2,4.8],fov:40}}>
    <ambientLight intensity={1.5}/><directionalLight position={[3,5,4]} intensity={2.5} color="#ffe4a5"/>
    <OpeningGift/>
  </Canvas></div>
}
