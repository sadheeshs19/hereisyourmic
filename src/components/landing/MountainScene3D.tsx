'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// 3D version of the closing scene: faceted snowy peaks, a floating wireless
// mic that bobs and glows, falling snow, and a slight camera drift that
// follows the pointer. Loaded lazily by MountainScene, which keeps the SVG
// drawing as the fallback.

const ICE = '#7dd3fc'
const GROUND_Y = -0.6

// Small seeded PRNG so the scene is identical on every load.
function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function radialTexture(stops: [number, string][]) {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  for (const [o, c] of stops) g.addColorStop(o, c)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// A low-poly peak: a jittered cone, split into flat facets, coloured snow
// above a ragged snow line and cool slate below.
function peakGeometry(radius: number, height: number, segments: number, seed: number) {
  const rand = rng(seed)
  const cone = new THREE.ConeGeometry(radius, height, segments, 5, true)
  cone.translate(0, height / 2, 0)
  const pos = cone.attributes.position
  const offsets = new Map<string, [number, number, number]>()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    if (y <= 0.001 || y >= height - 0.001) continue
    // Seam vertices are duplicated; key by position so both copies move together.
    const key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`
    if (!offsets.has(key)) {
      offsets.set(key, [(rand() - 0.5) * radius * 0.22, (rand() - 0.5) * height * 0.08, (rand() - 0.5) * radius * 0.22])
    }
    const [dx, dy, dz] = offsets.get(key)!
    pos.setXYZ(i, x + dx, y + dy, z + dz)
  }
  const geo = cone.toNonIndexed()
  geo.computeVertexNormals()

  const p = geo.attributes.position
  const colors = new Float32Array(p.count * 3)
  const snow = new THREE.Color('#f8fbff')
  const snowShade = new THREE.Color('#cfdcee')
  const rock = new THREE.Color('#8199c2')
  const rockDeep = new THREE.Color('#5f7aa8')
  const c = new THREE.Color()
  for (let f = 0; f < p.count; f += 3) {
    const y = (p.getY(f) + p.getY(f + 1) + p.getY(f + 2)) / 3 / height
    const line = 0.52 + (rand() - 0.5) * 0.16
    if (y > line) c.copy(rand() > 0.35 ? snow : snowShade)
    else c.copy(rock).lerp(rockDeep, rand() * 0.6)
    for (let k = 0; k < 3; k++) c.toArray(colors, (f + k) * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return geo
}

const PEAKS: { pos: [number, number, number]; r: number; h: number; seg: number; seed: number }[] = [
  { pos: [0, GROUND_Y, -9], r: 5.6, h: 8.6, seg: 7, seed: 11 },
  { pos: [-8.2, GROUND_Y, -12], r: 5.2, h: 6.6, seg: 6, seed: 23 },
  { pos: [8.6, GROUND_Y, -11], r: 5.6, h: 7.2, seg: 7, seed: 37 },
  { pos: [-15.5, GROUND_Y, -18], r: 6.5, h: 7.6, seg: 6, seed: 41 },
  { pos: [15.5, GROUND_Y, -19], r: 7, h: 8.4, seg: 7, seed: 53 },
  { pos: [-4.5, GROUND_Y, -21], r: 6.5, h: 6.4, seg: 6, seed: 67 },
  { pos: [5.5, GROUND_Y, -23], r: 7, h: 7.6, seg: 7, seed: 79 },
]

function Mountains() {
  const geos = useMemo(() => PEAKS.map((p) => peakGeometry(p.r, p.h, p.seg, p.seed)), [])
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos])
  return (
    <group>
      {PEAKS.map((p, i) => (
        <mesh key={i} geometry={geos[i]} position={p.pos}>
          <meshStandardMaterial vertexColors flatShading roughness={0.95} metalness={0} />
        </mesh>
      ))}
    </group>
  )
}

function Ground() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(90, 50, 60, 30)
    g.rotateX(-Math.PI / 2)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i)
      pos.setY(i, Math.sin(x * 0.35) * 0.08 + Math.cos(z * 0.5 + x * 0.1) * 0.06)
    }
    g.computeVertexNormals()
    return g
  }, [])
  useEffect(() => () => geo.dispose(), [geo])
  return (
    <mesh geometry={geo} position={[0, GROUND_Y, -8]}>
      <meshStandardMaterial color="#f7fafd" roughness={1} />
    </mesh>
  )
}

function Snow({ count = 650 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null)
  const { positions, speeds, sprite } = useMemo(() => {
    const rand = rng(7)
    const positions = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 28
      positions[i * 3 + 1] = GROUND_Y + rand() * 10
      positions[i * 3 + 2] = -12 + rand() * 18
      speeds[i] = 0.35 + rand() * 0.55
    }
    const sprite = radialTexture([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,1)'], [0.68, 'rgba(148,178,214,0.7)'], [1, 'rgba(148,178,214,0)']])
    return { positions, speeds, sprite }
  }, [count])
  useEffect(() => () => sprite.dispose(), [sprite])

  useFrame((state, delta) => {
    const pts = ref.current
    if (!pts) return
    const attr = pts.geometry.attributes.position as THREE.BufferAttribute
    const arr = attr.array as Float32Array
    const t = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] -= speeds[i] * delta
      arr[i * 3] += Math.sin(t * 0.6 + i) * 0.12 * delta
      if (arr[i * 3 + 1] < GROUND_Y) arr[i * 3 + 1] = GROUND_Y + 10
    }
    attr.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={sprite}
        size={0.11}
        sizeAttenuation
        transparent
        depthWrite={false}
        color="#ffffff"
        opacity={0.95}
      />
    </points>
  )
}

// Lines of latitude and longitude over the ball head, like a real grille.
function grilleGeometry(radius: number, lats: number, longs: number) {
  const pts: number[] = []
  const seg = 64
  for (let i = 1; i < lats; i++) {
    const phi = (i / lats) * Math.PI
    const y = Math.cos(phi) * radius
    const r = Math.sin(phi) * radius
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2, b = ((j + 1) / seg) * Math.PI * 2
      pts.push(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(b) * r, y, Math.sin(b) * r)
    }
  }
  for (let i = 0; i < longs; i++) {
    const theta = (i / longs) * Math.PI * 2
    for (let j = 0; j < seg / 2; j++) {
      const p1 = (j / (seg / 2)) * Math.PI, p2 = ((j + 1) / (seg / 2)) * Math.PI
      pts.push(
        Math.sin(p1) * Math.cos(theta) * radius, Math.cos(p1) * radius, Math.sin(p1) * Math.sin(theta) * radius,
        Math.sin(p2) * Math.cos(theta) * radius, Math.cos(p2) * radius, Math.sin(p2) * Math.sin(theta) * radius,
      )
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  return g
}

function Mic() {
  const group = useRef<THREE.Group>(null)
  const glow = useRef<THREE.Sprite>(null)
  const shadow = useRef<THREE.Mesh>(null)
  const rings = useRef<(THREE.Mesh | null)[]>([])

  const { bodyGeo, grilleGeo, glowTex, shadowTex } = useMemo(() => {
    // Tapered handle profile, bottom to top, spun around the Y axis.
    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.17, 0.0),
      new THREE.Vector2(0.2, 0.06),
      new THREE.Vector2(0.24, 0.5),
      new THREE.Vector2(0.3, 1.0),
      new THREE.Vector2(0.34, 1.32),
      new THREE.Vector2(0.35, 1.42),
      new THREE.Vector2(0.0, 1.42),
    ]
    return {
      bodyGeo: new THREE.LatheGeometry(profile, 48),
      grilleGeo: grilleGeometry(0.466, 14, 18),
      glowTex: radialTexture([[0, 'rgba(240,249,255,1)'], [0.2, 'rgba(186,230,253,0.55)'], [0.55, 'rgba(125,211,252,0.12)'], [1, 'rgba(125,211,252,0)']]),
      shadowTex: radialTexture([[0, 'rgba(51,65,85,0.55)'], [1, 'rgba(51,65,85,0)']]),
    }
  }, [])
  useEffect(() => () => { bodyGeo.dispose(); grilleGeo.dispose(); glowTex.dispose(); shadowTex.dispose() }, [bodyGeo, grilleGeo, glowTex, shadowTex])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    // Slow game-pickup hover: 3.2s cycle, matching the CSS version.
    const bob = (Math.sin((t / 3.2) * Math.PI * 2 - Math.PI / 2) + 1) / 2
    if (group.current) {
      group.current.position.y = bob * 0.32
      group.current.rotation.z = Math.sin((t / 3.2) * Math.PI * 2) * 0.05
      group.current.rotation.y = Math.sin(t * 0.35) * 0.35
    }
    if (glow.current) {
      const s = 2.5 + Math.sin(t * 1.6) * 0.15
      glow.current.scale.set(s, s, 1)
    }
    if (shadow.current) {
      const s = 1.25 - bob * 0.35
      shadow.current.scale.set(s, s, 1)
      ;(shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.75 - bob * 0.35
    }
    rings.current.forEach((ring, i) => {
      if (!ring) return
      const p = ((t / 3.6) + i / 3) % 1
      const s = 0.55 + p * 1.9
      ring.scale.set(s, s, 1)
      ;(ring.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.55
    })
  })

  return (
    <group>
      <mesh ref={shadow} position={[0, GROUND_Y + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.6, 1.6]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      <group ref={group}>
        <sprite ref={glow} position={[0, 1.95, -0.35]}>
          <spriteMaterial map={glowTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(m) => { rings.current[i] = m }} position={[0, 1.95, -0.2]}>
            <ringGeometry args={[0.97, 1, 96]} />
            <meshBasicMaterial color={ICE} transparent depthWrite={false} />
          </mesh>
        ))}
        <pointLight position={[0, 1.95, 0.6]} color={ICE} intensity={6} distance={5} decay={2} />

        {/* Handle */}
        <mesh geometry={bodyGeo}>
          <meshStandardMaterial color="#1f2937" metalness={0.6} roughness={0.35} />
        </mesh>
        {/* Status light and screen on the front of the handle */}
        <mesh position={[0, 1.18, 0.33]}>
          <sphereGeometry args={[0.03, 16, 16]} />
          <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={2.2} />
        </mesh>
        <mesh position={[0, 0.98, 0.315]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.2, 0.11, 0.02]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.1} />
        </mesh>
        {/* Grip rings */}
        {[0.42, 0.5, 0.58].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.245 + (y - 0.42) * 0.12, 0.008, 8, 48]} />
            <meshStandardMaterial color="#0f172a" roughness={0.6} />
          </mesh>
        ))}
        {/* Stub antenna */}
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.22, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial color={ICE} emissive={ICE} emissiveIntensity={1.4} />
        </mesh>
        {/* Collar */}
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.44, 0.37, 0.18, 48]} />
          <meshStandardMaterial color="#e2e8f0" metalness={1} roughness={0.18} />
        </mesh>
        {/* Ball grille: polished sphere with a wire mesh over it */}
        <mesh position={[0, 1.95, 0]}>
          <sphereGeometry args={[0.46, 48, 32]} />
          <meshStandardMaterial color="#f1f5f9" metalness={1} roughness={0.28} />
        </mesh>
        <lineSegments geometry={grilleGeo} position={[0, 1.95, 0]}>
          <lineBasicMaterial color="#475569" transparent opacity={0.55} />
        </lineSegments>
      </group>
    </group>
  )
}

// Drift the camera a little toward the pointer for a sense of depth.
function CameraRig() {
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 0.7 - camera.position.x) * 0.04
    camera.position.y += (2.0 + pointer.y * 0.35 - camera.position.y) * 0.04
    camera.lookAt(0, 2.2, -3)
  })
  return null
}

export default function MountainScene3D({ active, onReady }: { active: boolean; onReady: () => void }) {
  // Soft studio reflections for the metal parts of the mic.
  const envMap = useRef<THREE.Texture | null>(null)
  useEffect(() => () => envMap.current?.dispose(), [])

  return (
    <Canvas
      className="mountain-canvas"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: [0, 2.0, 10], fov: 34, near: 0.1, far: 90 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.0
        const pmrem = new THREE.PMREMGenerator(gl)
        envMap.current = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
        scene.environment = envMap.current
        pmrem.dispose()
        onReady()
      }}
      aria-hidden
    >
      <fog attach="fog" args={['#e6eef8', 16, 48]} />
      <hemisphereLight args={['#eaf2ff', '#dfe8f4', 0.75]} />
      <directionalLight position={[-7, 8, 5]} intensity={2.6} color="#fffaf2" />
      <directionalLight position={[7, 4, -4]} intensity={0.6} color="#c7dcf5" />
      <CameraRig />
      <Mountains />
      <Ground />
      <Mic />
      <Snow />
    </Canvas>
  )
}
