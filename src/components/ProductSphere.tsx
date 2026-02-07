import { useMemo, useRef, useCallback, useEffect, useState } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { MapControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import ProductCard3D from './ProductCard3D'
import { calculatePositions } from '../utils/sphereLayout'
import type { Product } from '../lib/supabase'

interface ProductMapProps {
  products: Product[]
  filteredIds: Set<string>
  onProductClick: (product: Product) => void
  isFiltered?: boolean
}

/** Estado de la animacion fly-to */
interface FlyToState {
  active: boolean
  target: THREE.Vector3
  product: Product | null
  progress: number
  startPos: THREE.Vector3
  startTarget: THREE.Vector3
  zoomTarget: number
}

function CameraAnimator({
  flyTo,
  onArrived,
  controlsRef,
}: {
  flyTo: React.MutableRefObject<FlyToState>
  onArrived: (product: Product | null) => void
  controlsRef: React.MutableRefObject<any>
}) {
  const { camera } = useThree()

  useFrame((_, delta) => {
    const state = flyTo.current
    if (!state.active) return

    // Avanzar progreso (duracion ~0.6s para que sea dinámico)
    state.progress = Math.min(state.progress + delta * 1.6, 1)

    // Easing: ease-in-out cubic para maxima suavidad
    const t = state.progress
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

    // Interpolar posicion de la camara
    const targetCamPos = new THREE.Vector3(
      state.target.x,
      state.target.y,
      state.target.z + state.zoomTarget
    )
    camera.position.lerpVectors(state.startPos, targetCamPos, ease)

    // Interpolar target de MapControls
    if (controlsRef.current) {
      const ctrl = controlsRef.current
      ctrl.target.lerpVectors(state.startTarget, state.target, ease)
      ctrl.update()
    }

    // Llegamos?
    if (state.progress >= 1) {
      state.active = false
      const product = state.product
      state.product = null
      onArrived(product)
    }
  })

  return null
}

function MapContent({
  products,
  filteredIds,
  onProductClick,
  onViewChange,
  zoomMultiplier,
}: ProductMapProps & { 
  onViewChange: (isReset: boolean) => void,
  zoomMultiplier: number 
}) {
  const lastPositions = useRef(new Map<string, [number, number, number]>())
  const arcScales = useRef(new Map<string, number>())
  const controlsRef = useRef<any>(null)
  const isInitialLoad = useRef(true)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Estado fly-to con ref (no causa re-render)
  const flyTo = useRef<FlyToState>({
    active: false,
    target: new THREE.Vector3(),
    product: null,
    progress: 0,
    startPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    zoomTarget: 8,
  })

  const { camera } = useThree()
  const lastIsReset = useRef(true)

  // Calcular posiciones en grilla plana con efecto arco
  const positions = useMemo(() => {
    const filteredProducts = products.filter((p) => filteredIds.has(p.id))
    return calculatePositions(
      filteredProducts,
      products,
      lastPositions.current,
      arcScales.current,
      isMobile
    )
  }, [products, filteredIds, isMobile])

  // Detectar si la vista esta "resetada" o el usuario movio el mapa
  useFrame(() => {
    if (!controlsRef.current) return
    
    const ctrl = controlsRef.current
    const targetOffset = new THREE.Vector3(0, 0.3, 0)
    const isAtTarget = ctrl.target.distanceTo(targetOffset) < 0.1
    
    // Calcular distancia esperada de reset
    const count = filteredIds.size
    const cols = Math.ceil(Math.sqrt(count * 1.6))
    const isPortrait = window.innerHeight > window.innerWidth
    let expectedDist = Math.max(7, Math.min(18, (cols * 1.8) / 1.05)) * zoomMultiplier
    if (isPortrait) {
      expectedDist = Math.max(9, Math.min(22, (cols * 2.2) / 1.05)) * zoomMultiplier
    }

    const currentDist = camera.position.distanceTo(ctrl.target)
    const isDefaultZoom = Math.abs(currentDist - expectedDist) < 0.5
    const nextIsReset = isAtTarget && isDefaultZoom

    // SOLO llamar si el estado realmente cambia para evitar re-renders infinitos
    if (lastIsReset.current !== nextIsReset) {
      lastIsReset.current = nextIsReset
      onViewChange(nextIsReset)
    }
  })

  const resetView = useCallback(() => {
    const count = filteredIds.size
    if (count === 0) return

    const cols = Math.ceil(Math.sqrt(count * 1.6))
    const isPortrait = window.innerHeight > window.innerWidth
    
    // Aplicamos el multiplicador elegido al cálculo de distancia
    let zoomDist = Math.max(7, Math.min(18, (cols * 1.8) / 1.05)) * zoomMultiplier
    if (isPortrait) {
      zoomDist = Math.max(9, Math.min(22, (cols * 2.2) / 1.05)) * zoomMultiplier
    }

    flyTo.current = {
      active: true,
      target: new THREE.Vector3(0, 0.3, 0),
      product: null,
      progress: 0,
      startPos: camera.position.clone(),
      startTarget: controlsRef.current
        ? controlsRef.current.target.clone()
        : new THREE.Vector3(0, 0, 0),
      zoomTarget: zoomDist
    }
  }, [filteredIds, camera, zoomMultiplier])

  // Exponer resetView al window para el boton flotante
  useEffect(() => {
    ;(window as any).resetEsferaView = resetView
  }, [resetView])

  // Efecto para centrar camara cuando cambian los filtros, el tamaño de ventana o el multiplicador
  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false
    }
    resetView()
  }, [filteredIds, resetView, zoomMultiplier])

  // Cuando se hace click en una card, iniciar fly-to
  const handleCardClick = useCallback(
    (product: Product, position: [number, number, number]) => {
      if (flyTo.current.active) return

      flyTo.current = {
        active: true,
        target: new THREE.Vector3(position[0], position[1], position[2]),
        product: product,
        progress: 0,
        startPos: camera.position.clone(),
        startTarget: controlsRef.current
          ? controlsRef.current.target.clone()
          : new THREE.Vector3(0, 0, 0),
        zoomTarget: 3.5, // Zoom bien cerca de la carta
      }
    },
    [camera]
  )

  // Cuando la camara llega, abrir el modal (si habia un producto seleccionado)
  const handleArrived = useCallback(
    (product: Product | null) => {
      if (product) onProductClick(product)
    },
    [onProductClick]
  )

  return (
    <>
      {/* Iluminacion */}
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 15]} intensity={0.6} />
      <pointLight position={[-10, -5, 10]} intensity={0.2} color="#818cf8" />

      {/* Estrellas de fondo */}
      <Stars
        radius={100}
        depth={80}
        count={1500}
        factor={3}
        saturation={0.1}
        fade
        speed={0.2}
      />

      {/* Animador de camara */}
      <CameraAnimator
        flyTo={flyTo}
        onArrived={handleArrived}
        controlsRef={controlsRef}
      />

      {/* Cards flotantes */}
      {products.map((product) => {
        const pos = positions.get(product.id) || [0, 0, 0]
        const isVisible = filteredIds.has(product.id)
        const scale = arcScales.current.get(product.id) ?? 0.85

        return (
          <ProductCard3D
            key={product.id}
            product={product}
            position={pos as [number, number, number]}
            visible={isVisible}
            arcScale={scale}
            onClick={handleCardClick}
          />
        )
      })}

      {/* MapControls: pan y zoom, sin rotacion, optimizado para touch */}
      <MapControls
        ref={controlsRef}
        enableRotate={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={3}
        maxDistance={45}
        panSpeed={1.2}
        zoomSpeed={1.0}
        screenSpacePanning={true}
      />
    </>
  )
}

export default function ProductSphere({
  products,
  filteredIds,
  onProductClick,
  isFiltered = false,
}: ProductMapProps) {
  const [isReset, setIsReset] = useState(true)
  const zoomMultiplier = 0.8
  
  // El boton aparece si la camara NO esta en reposo O si hay algun filtro activo
  // (Si hay filtros, el boton sirve tambien para indicar que estamos en una vista filtrada)
  const showResetButton = !isReset || isFiltered

  const handleResetClick = () => {
    if ((window as any).resetEsferaView) {
      (window as any).resetEsferaView()
    }
  }

  return (
    <div className="sphere-container">
      <Canvas
        camera={{ position: [0, 0, 12], fov: 50 }}
        style={{ background: 'transparent' }}
        dpr={[1, 2]}
      >
        <MapContent
          products={products}
          filteredIds={filteredIds}
          onProductClick={onProductClick}
          onViewChange={setIsReset}
          zoomMultiplier={zoomMultiplier}
        />
      </Canvas>

      <button
        className={`reset-view-btn ${showResetButton ? 'reset-view-btn--visible' : ''}`}
        onClick={handleResetClick}
        title="Resetear Vista"
        aria-label="Resetear Vista"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      </button>
    </div>
  )
}
