import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows, Float } from '@react-three/drei'
import * as THREE from 'three'

function CarModel() {
  const carRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!carRef.current) return
    // Gentle auto-rotation when not being interacted with
    carRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.4 - 0.2
  })

  const bodyColor = '#1e40af'     // deep blue
  const accentColor = '#f59e0b'   // amber
  const darkColor = '#0f172a'
  const glassColor = '#93c5fd'
  const rimColor = '#d4af37'

  return (
    <group ref={carRef} position={[0, -0.5, 0]}>

      {/* ── Main body lower ── */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[4.2, 0.7, 1.9]} />
        <meshStandardMaterial color={bodyColor} metalness={0.7} roughness={0.2} />
      </mesh>

      {/* ── Body upper (cabin) ── */}
      <mesh position={[0.1, 0.85, 0]} castShadow>
        <boxGeometry args={[2.6, 0.6, 1.75]} />
        <meshStandardMaterial color={bodyColor} metalness={0.7} roughness={0.2} />
      </mesh>

      {/* ── Roof ── */}
      <mesh position={[0, 1.22, 0]} castShadow>
        <boxGeometry args={[2.3, 0.2, 1.65]} />
        <meshStandardMaterial color={bodyColor} metalness={0.7} roughness={0.15} />
      </mesh>

      {/* ── Hood (front slope) ── */}
      <mesh position={[1.55, 0.52, 0]} rotation={[0, 0, -0.18]} castShadow>
        <boxGeometry args={[1.3, 0.08, 1.85]} />
        <meshStandardMaterial color={bodyColor} metalness={0.7} roughness={0.2} />
      </mesh>

      {/* ── Trunk (rear slope) ── */}
      <mesh position={[-1.55, 0.52, 0]} rotation={[0, 0, 0.18]} castShadow>
        <boxGeometry args={[1.3, 0.08, 1.85]} />
        <meshStandardMaterial color={bodyColor} metalness={0.7} roughness={0.2} />
      </mesh>

      {/* ── Front windshield ── */}
      <mesh position={[1.1, 0.92, 0]} rotation={[0, 0, -1.0]}>
        <planeGeometry args={[0.85, 1.6]} />
        <meshStandardMaterial color={glassColor} transparent opacity={0.4} metalness={0.1} roughness={0} side={THREE.DoubleSide} />
      </mesh>

      {/* ── Rear windshield ── */}
      <mesh position={[-1.0, 0.92, 0]} rotation={[0, 0, 1.0]}>
        <planeGeometry args={[0.85, 1.6]} />
        <meshStandardMaterial color={glassColor} transparent opacity={0.35} metalness={0.1} roughness={0} side={THREE.DoubleSide} />
      </mesh>

      {/* ── Side windows left ── */}
      <mesh position={[0.15, 0.92, 0.88]}>
        <planeGeometry args={[2.0, 0.5]} />
        <meshStandardMaterial color={glassColor} transparent opacity={0.35} metalness={0.1} roughness={0} side={THREE.DoubleSide} />
      </mesh>
      {/* ── Side windows right ── */}
      <mesh position={[0.15, 0.92, -0.88]}>
        <planeGeometry args={[2.0, 0.5]} />
        <meshStandardMaterial color={glassColor} transparent opacity={0.35} metalness={0.1} roughness={0} side={THREE.DoubleSide} />
      </mesh>

      {/* ── Front bumper ── */}
      <mesh position={[2.15, 0.15, 0]} castShadow>
        <boxGeometry args={[0.12, 0.35, 1.7]} />
        <meshStandardMaterial color={darkColor} metalness={0.3} roughness={0.5} />
      </mesh>

      {/* ── Rear bumper ── */}
      <mesh position={[-2.15, 0.15, 0]} castShadow>
        <boxGeometry args={[0.12, 0.35, 1.7]} />
        <meshStandardMaterial color={darkColor} metalness={0.3} roughness={0.5} />
      </mesh>

      {/* ── Grille ── */}
      <mesh position={[2.16, 0.22, 0]}>
        <boxGeometry args={[0.05, 0.28, 1.1]} />
        <meshStandardMaterial color="#111827" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* ── Headlights (front) ── */}
      <mesh position={[2.15, 0.35, 0.55]}>
        <boxGeometry args={[0.1, 0.15, 0.35]} />
        <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={2} />
      </mesh>
      <mesh position={[2.15, 0.35, -0.55]}>
        <boxGeometry args={[0.1, 0.15, 0.35]} />
        <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={2} />
      </mesh>

      {/* ── Taillights (rear) ── */}
      <mesh position={[-2.15, 0.35, 0.55]}>
        <boxGeometry args={[0.1, 0.15, 0.38]} />
        <meshStandardMaterial color="#fca5a5" emissive="#dc2626" emissiveIntensity={1.5} />
      </mesh>
      <mesh position={[-2.15, 0.35, -0.55]}>
        <boxGeometry args={[0.1, 0.15, 0.38]} />
        <meshStandardMaterial color="#fca5a5" emissive="#dc2626" emissiveIntensity={1.5} />
      </mesh>

      {/* ── Door lines ── */}
      {[0.2, -0.3].map((x, i) => (
        <mesh key={i} position={[x, 0.35, 0.96]}>
          <boxGeometry args={[0.02, 0.55, 0.01]} />
          <meshStandardMaterial color="#1e3a8a" metalness={0.8} roughness={0.1} />
        </mesh>
      ))}
      {[0.2, -0.3].map((x, i) => (
        <mesh key={i} position={[x, 0.35, -0.96]}>
          <boxGeometry args={[0.02, 0.55, 0.01]} />
          <meshStandardMaterial color="#1e3a8a" metalness={0.8} roughness={0.1} />
        </mesh>
      ))}

      {/* ── Side skirts ── */}
      <mesh position={[0, 0.02, 0.97]}>
        <boxGeometry args={[3.8, 0.12, 0.06]} />
        <meshStandardMaterial color={darkColor} metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.02, -0.97]}>
        <boxGeometry args={[3.8, 0.12, 0.06]} />
        <meshStandardMaterial color={darkColor} metalness={0.4} roughness={0.4} />
      </mesh>

      {/* ── Wheels ── */}
      {[
        [1.2, -0.12, 1.02],
        [1.2, -0.12, -1.02],
        [-1.2, -0.12, 1.02],
        [-1.2, -0.12, -1.02],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          {/* Tire */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.28, 32]} />
            <meshStandardMaterial color="#111" roughness={0.9} metalness={0.0} />
          </mesh>
          {/* Rim outer */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.30, 0.30, 0.30, 32]} />
            <meshStandardMaterial color={rimColor} metalness={0.95} roughness={0.05} />
          </mesh>
          {/* Rim center hub */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.10, 0.10, 0.32, 16]} />
            <meshStandardMaterial color={accentColor} metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Spokes */}
          {[0, 1, 2, 3, 4].map(s => (
            <mesh key={s} rotation={[Math.PI / 2, (s * Math.PI * 2) / 5, 0]}>
              <boxGeometry args={[0.04, 0.31, 0.04]} />
              <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.1} />
            </mesh>
          ))}
          {/* Amber accent ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.38, 0.025, 8, 32]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.3} metalness={0.8} roughness={0.1} />
          </mesh>
        </group>
      ))}

      {/* ── Exhaust ── */}
      <mesh position={[-2.1, -0.05, 0.6]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.07, 0.2, 12]} />
        <meshStandardMaterial color="#6b7280" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* ── Antenna ── */}
      <mesh position={[-0.5, 1.35, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.3, 6]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* ── Accent stripe ── */}
      <mesh position={[0, 0.3, 0.96]}>
        <boxGeometry args={[4.0, 0.04, 0.015]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.3, -0.96]}>
        <boxGeometry args={[4.0, 0.04, 0.015]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.5} metalness={0.6} />
      </mesh>

      {/* ── Point lights for headlight glow ── */}
      <pointLight position={[2.2, 0.35, 0.55]} color="#fbbf24" intensity={1.5} distance={2} />
      <pointLight position={[2.2, 0.35, -0.55]} color="#fbbf24" intensity={1.5} distance={2} />
      <pointLight position={[-2.2, 0.35, 0.55]} color="#dc2626" intensity={0.8} distance={1.5} />
      <pointLight position={[-2.2, 0.35, -0.55]} color="#dc2626" intensity={0.8} distance={1.5} />
    </group>
  )
}

interface Car3DProps {
  height?: number
  autoRotate?: boolean
  className?: string
}

export default function Car3D({ height = 400, autoRotate = true, className = '' }: Car3DProps) {
  return (
    <div style={{ height }} className={`w-full ${className}`}>
      <Canvas
        camera={{ position: [5, 2.5, 5], fov: 45 }}
        shadows
        gl={{ antialias: true, alpha: true }}
      >
        {/* Lights */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[8, 10, 5]}
          intensity={1.8}
          castShadow
          shadow-mapSize={[2048, 2048]}
          color="#ffffff"
        />
        <directionalLight position={[-5, 5, -5]} intensity={0.5} color="#93c5fd" />
        <directionalLight position={[0, -2, 0]} intensity={0.2} color="#f59e0b" />

        {/* Environment for reflections */}
        <Environment preset="city" />

        {/* Car */}
        <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.3}>
          <CarModel />
        </Float>

        {/* Shadow on floor */}
        <ContactShadows
          position={[0, -1.05, 0]}
          opacity={0.6}
          scale={10}
          blur={2}
          far={4}
          color="#0f172a"
        />

        {/* Controls */}
        <OrbitControls
          autoRotate={autoRotate}
          autoRotateSpeed={1.2}
          enablePan={false}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.2}
          minDistance={4}
          maxDistance={12}
        />
      </Canvas>
    </div>
  )
}
