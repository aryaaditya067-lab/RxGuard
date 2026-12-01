import React, { useMemo, useRef, Component } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Float, ContactShadows } from '@react-three/drei'
import { Logo } from './Art.jsx'

function shieldShape(scale = 1) {
  const s = new THREE.Shape()
  const p = (x, y) => [(x - 50) / 50 * scale, -(y - 55) / 50 * scale]
  s.moveTo(...p(50, 4))
  s.lineTo(...p(92, 18))
  s.lineTo(...p(92, 52))
  s.bezierCurveTo(...p(92, 78), ...p(74, 96), ...p(50, 106))
  s.bezierCurveTo(...p(26, 96), ...p(8, 78), ...p(8, 52))
  s.lineTo(...p(8, 18))
  s.lineTo(...p(50, 4))
  return s
}

function Capsule({ scale = 1, tilt = -0.7 }) {
  return (
    <group rotation={[0, 0, tilt]} scale={scale}>
      <group position={[-0.24, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 0.48, 48]} /><meshPhysicalMaterial color="#ffffff" roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} /></mesh>
        <mesh position={[-0.24, 0, 0]}><sphereGeometry args={[0.3, 48, 48]} /><meshPhysicalMaterial color="#ffffff" roughness={0.18} clearcoat={1} /></mesh>
      </group>
      <group position={[0.24, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 0.48, 48]} /><meshPhysicalMaterial color="#f97316" roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} /></mesh>
        <mesh position={[0.24, 0, 0]}><sphereGeometry args={[0.3, 48, 48]} /><meshPhysicalMaterial color="#f97316" roughness={0.2} clearcoat={1} /></mesh>
      </group>
    </group>
  )
}

function Hero() {
  const group = useRef()
  const ring = useRef()
  const geo = useMemo(() => new THREE.ExtrudeGeometry(shieldShape(1.35), { depth: 0.32, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 10, curveSegments: 48 }), [])
  const inner = useMemo(() => new THREE.ExtrudeGeometry(shieldShape(1.08), { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4, curveSegments: 48 }), [])
  useMemo(() => { geo.center(); inner.center() }, [geo, inner])
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, Math.sin(t * 0.5) * 0.35 + state.pointer.x * 0.5, 0.05)
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -state.pointer.y * 0.3, 0.05)
    }
    if (ring.current) ring.current.rotation.z += dt * 0.6
  })
  return (
    <group ref={group}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color="#ffc48f" transmission={1} thickness={0.9} roughness={0.05} ior={1.4} clearcoat={1} clearcoatRoughness={0.05}
          attenuationColor="#ffa25a" attenuationDistance={3.5} envMapIntensity={1.8} transparent />
      </mesh>
      <mesh geometry={inner} position={[0, 0, -0.05]}>
        <meshPhysicalMaterial color="#0f5f55" roughness={0.25} metalness={0.1} clearcoat={0.6} transparent opacity={0.55} />
      </mesh>
      <group position={[0, 0.02, 0.05]}><Capsule scale={1.15} /></group>
      <group rotation={[1.25, 0.25, 0]}>
        <mesh ref={ring}><torusGeometry args={[1.95, 0.022, 16, 160]} /><meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={0.6} metalness={0.6} roughness={0.25} /></mesh>
      </group>
    </group>
  )
}

function Floaters() {
  const items = [[-2.6, 1.6, -1.5, 0.35, 0.4], [2.5, 1.9, -2, 0.3, -0.9], [-2.3, -1.6, -1, 0.28, 1.2], [2.7, -1.4, -1.2, 0.33, -0.3], [0.2, 2.5, -2.5, 0.22, 0.9]]
  return items.map(([x, y, z, s, r], i) => (
    <Float key={i} speed={1.2 + i * 0.2} rotationIntensity={1.2} floatIntensity={1.4}>
      <group position={[x, y, z]}><Capsule scale={s} tilt={r} /></group>
    </Float>
  ))
}

class Boundary extends Component {
  constructor(p) { super(p); this.state = { err: false } }
  static getDerivedStateFromError() { return { err: true } }
  render() { return this.state.err ? <div className="grid h-full place-items-center"><Logo size={180} /></div> : this.props.children }
}

export default function Shield3D({ className = '' }) {
  return (
    <div className={className}>
      <Boundary>
        <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 6.2], fov: 35 }} gl={{ alpha: true, antialias: true }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[3, 4, 5]} intensity={1.6} />
          <pointLight position={[-3, -2, 3]} intensity={18} color="#fb923c" />
          <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.8}><Hero /></Float>
          <Floaters />
          <ContactShadows position={[0, -2.1, 0]} opacity={0.35} scale={8} blur={2.6} far={3} color="#03201c" />
          <Environment resolution={256}>
            <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[8, 2, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={2} position={[-5, 0, 2]} scale={[2, 6, 1]} color="#ffd8b0" />
            <Lightformer form="rect" intensity={2} position={[5, 0, 2]} scale={[2, 6, 1]} color="#9ff0e0" />
            <Lightformer form="ring" intensity={2.5} position={[0, -3, 4]} scale={3} color="#fb923c" />
          </Environment>
        </Canvas>
      </Boundary>
    </div>
  )
}
