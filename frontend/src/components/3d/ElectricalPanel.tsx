
import { useRef, type ComponentRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Text } from '@react-three/drei'
import type { Indicator } from '../../types/indicator'

const indicatorColors: Record<string, string> = {
  red: '#ef3030',
  green: '#22c55e',
  yellow: '#facc15',
  blue: '#3b82f6',
  orange: '#f97316',
}

function getColor(color: string | null) {
  return indicatorColors[color?.toLowerCase() ?? ''] ?? '#94a3b8'
}

function CabinetBody() {
  const metal = {
    color: '#64748b',
    metalness: 0.75,
    roughness: 0.3,
  }

  const screwPositions: [number, number][] = [
    [-1.65, 2.12],
    [1.65, 2.12],
    [-1.65, -2.12],
    [1.65, -2.12],
  ]

  return (
    <group>
      {/* Main cabinet body */}
      <mesh>
        <boxGeometry args={[4, 5, 0.65]} />
        <meshStandardMaterial {...metal} />
      </mesh>

      {/* Front door */}
      <mesh position={[0, 0, 0.36]}>
        <boxGeometry args={[3.82, 4.82, 0.12]} />
        <meshStandardMaterial
          color="#94a3b8"
          metalness={0.65}
          roughness={0.38}
        />
      </mesh>

      {/* Door inner border */}
      <mesh position={[0, 0, 0.43]}>
        <boxGeometry args={[3.65, 4.65, 0.025]} />
        <meshStandardMaterial
          color="#475569"
          metalness={0.7}
          roughness={0.35}
        />
      </mesh>

      {/* Door surface */}
      <mesh position={[0, 0, 0.45]}>
        <boxGeometry args={[3.58, 4.58, 0.035]} />
        <meshStandardMaterial
          color="#9ca3af"
          metalness={0.45}
          roughness={0.4}
        />
      </mesh>

      {/* Door edge trims */}
      {[-1.81, 1.81].map((x) => (
        <mesh key={`vertical-${x}`} position={[x, 0, 0.49]}>
          <boxGeometry args={[0.035, 4.65, 0.035]} />
          <meshStandardMaterial
            color="#475569"
            metalness={0.9}
            roughness={0.25}
          />
        </mesh>
      ))}

      {[-2.31, 2.31].map((y) => (
        <mesh key={`horizontal-${y}`} position={[0, y, 0.49]}>
          <boxGeometry args={[3.65, 0.035, 0.035]} />
          <meshStandardMaterial
            color="#475569"
            metalness={0.9}
            roughness={0.25}
          />
        </mesh>
      ))}

      {/* Industrial mounting screws */}
      {screwPositions.map(([x, y], index) => (
        <group key={index} position={[x, y, 0.5]}>
          {/* Screw washer */}
          <mesh>
            <torusGeometry args={[0.075, 0.012, 12, 32]} />
            <meshStandardMaterial
              color="#cbd5e1"
              metalness={1}
              roughness={0.2}
            />
          </mesh>

          {/* Screw head */}
          <mesh>
            <cylinderGeometry args={[0.052, 0.052, 0.025, 24]} />
            <meshStandardMaterial
              color="#94a3b8"
              metalness={1}
              roughness={0.18}
            />
          </mesh>

          {/* Screw slot */}
          <mesh position={[0, 0, 0.015]}>
            <boxGeometry args={[0.055, 0.009, 0.006]} />
            <meshBasicMaterial color="#1e293b" />
          </mesh>
        </group>
      ))}

      {/* Hinges */}
      {[-1.8, 1.8].map((y) => (
        <mesh key={y} position={[1.96, y, 0.25]}>
          <boxGeometry args={[0.12, 0.28, 0.22]} />
          <meshStandardMaterial
            color="#334155"
            metalness={0.9}
          />
        </mesh>
      ))}

      {/* Door handle */}
      <mesh position={[1.48, 0, 0.52]}>
        <boxGeometry args={[0.1, 0.65, 0.12]} />
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Handle lock */}
      <mesh position={[1.48, -0.12, 0.59]}>
        <cylinderGeometry args={[0.055, 0.055, 0.035, 24]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={1}
        />
      </mesh>

      {/* Identification plate */}
      <mesh position={[0, 2.05, 0.5]}>
        <boxGeometry args={[2.5, 0.35, 0.035]} />
        <meshStandardMaterial
          color="#172033"
          metalness={0.5}
          roughness={0.35}
        />
      </mesh>
    </group>
  )
}

function IndicatorLamp({
  indicator,
  position,
}: {
  indicator: Indicator
  position: [number, number, number]
}) {
  const color = getColor(indicator.color)
  const isOn = indicator.isOn

  return (
    <group position={position}>
      {/* Main metal housing */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.12, 48]} />
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.95}
          roughness={0.22}
        />
      </mesh>

      {/* Chrome outer ring */}
      <mesh position={[0, 0, 0.065]}>
        <torusGeometry args={[0.16, 0.025, 16, 48]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={1}
          roughness={0.18}
        />
      </mesh>

      {/* Inner dark rim */}
      <mesh position={[0, 0, 0.075]}>
        <torusGeometry args={[0.135, 0.012, 12, 40]} />
        <meshStandardMaterial
          color="#334155"
          metalness={0.8}
          roughness={0.25}
        />
      </mesh>

      {/* Colored LED glass */}
      <mesh position={[0, 0, 0.085]}>
        <sphereGeometry args={[0.125, 40, 32]} />
        <meshPhysicalMaterial
          color={isOn ? color : '#273449'}
          emissive={isOn ? color : '#000000'}
          emissiveIntensity={isOn ? 5 : 0}
          roughness={isOn ? 0.08 : 0.35}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.04}
          toneMapped={false}
        />
      </mesh>

      {/* Glass highlight */}
      <mesh
        position={[-0.035, 0.045, 0.185]}
        scale={[0.035, 0.018, 0.008]}
      >
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={isOn ? 0.75 : 0.12}
        />
      </mesh>

      {/* Main colored glow */}
      {isOn && (
        <>
          <pointLight
            color={color}
            intensity={3.5}
            distance={2.2}
            decay={1.6}
          />

          {/* Additional soft glow */}
          <pointLight
            color={color}
            intensity={1.5}
            distance={3.5}
            decay={2}
          />
        </>
      )}

      {/* Indicator code */}
      <Text
        position={[0, -0.3, 0.02]}
        fontSize={0.13}
        color="#172033"
        anchorX="center"
        anchorY="middle"
        maxWidth={0.7}
      >
        {indicator.code}
      </Text>
    </group>
  )
}

function IndicatorLayout({
  indicators,
}: {
  indicators: Indicator[]
}) {
  const count = indicators.length

  if (count === 0) return null

  const columns = Math.min(4, count)
  const rows = Math.ceil(count / columns)

  const spacingX = 0.78
  const spacingY = Math.min(0.85, 3.5 / rows)

  return (
    <group position={[0, 0.15, 0.55]}>
      {indicators.map((indicator, index) => {
        const row = Math.floor(index / columns)
        const column = index % columns

        const itemsInRow = Math.min(
          columns,
          count - row * columns,
        )

        const x = (column - (itemsInRow - 1) / 2) * spacingX
        const y = ((rows - 1) / 2 - row) * spacingY

        return (
          <IndicatorLamp
            key={indicator.id}
            indicator={indicator}
            position={[x, y, 0]}
          />
        )
      })}
    </group>
  )
}

interface ElectricalPanelProps {
  indicators: Indicator[]
  name: string
}

function ElectricalPanel({
  indicators,
  name,
}: ElectricalPanelProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)

  return (
    <section className="panel-view min-w-0 w-full overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3">
        <h2 className="font-bold text-[var(--color-text)]">
          مدل سه‌بعدی تابلو برق
        </h2>
        <button
          type="button"
          className="flex min-h-10 items-center gap-2 rounded-xl border border-[var(--color-border)] px-3 text-xs font-bold text-[var(--color-accent)] transition-colors hover:bg-[var(--tint)]"
          onClick={() => controls.current?.reset()}
        >
          <svg aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <path d="M3 4v6h6M3 10a9 9 0 1 1 2 8" />
          </svg>
          بازنشانی نما
        </button>
      </div>

      <div className="panel-stage">
        <Canvas
          frameloop="demand"
          camera={{ position: [3, 1.8, 9.2], fov: 42 }}
          dpr={[1, 1.5]}
        >
          {/* The transparent canvas reveals the static drafting grid. */}

          <ambientLight intensity={1.5} />

          <directionalLight
            position={[5, 8, 6]}
            intensity={2.5}
          />

          <directionalLight
            position={[-5, 3, -4]}
            intensity={1}
          />

          <CabinetBody />

          {/* Dynamic cabinet name */}
          <Text
            position={[0, 2.05, 0.55]}
            fontSize={0.14}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            maxWidth={2.3}
            textAlign="center"
          >
            {name}
          </Text>

          {/* Dynamic indicators */}
          <IndicatorLayout indicators={indicators} />

          <OrbitControls
            ref={controls}
            enableDamping
            dampingFactor={0.06}
            minDistance={5}
            maxDistance={15}
            maxPolarAngle={Math.PI / 1.8}
          />
        </Canvas>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] px-4 py-3 text-xs leading-6 text-[var(--color-text-secondary)]">
        <span className="font-bold text-[var(--color-text)]">
          {indicators.length.toLocaleString('fa-IR')} چراغ ثبت‌شده روی این تابلو
        </span>
        <span>برای چرخش بکشید و برای بزرگ‌نمایی از اسکرول یا دو انگشت استفاده کنید.</span>
        <span className="basis-full">وضعیت چراغ‌ها مطابق اطلاعات دریافتی از سامانه است.</span>
      </div>
    </section>
  )
}

export default ElectricalPanel
