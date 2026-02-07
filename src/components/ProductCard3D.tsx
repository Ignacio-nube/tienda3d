import { useState } from 'react'
import { Html } from '@react-three/drei'
import { useSpring, animated } from '@react-spring/three'
import * as THREE from 'three'
import type { Product } from '../lib/supabase'
import { translateCategory } from './CategoryFilters'

interface ProductCard3DProps {
  product: Product
  position: [number, number, number]
  visible: boolean
  arcScale: number
  onClick: (product: Product, position: [number, number, number]) => void
}

const AnimatedGroup = animated.group

export default function ProductCard3D({
  product,
  position,
  visible,
  arcScale,
  onClick,
}: ProductCard3DProps) {
  const [imageLoaded, setImageLoaded] = useState(false)

  // Spring para posicion y escala (arcScale afecta el tamaño)
  const spring = useSpring({
    position: position,
    scale: visible ? arcScale : 0,
    config: { mass: 1, tension: 180, friction: 22 },
  })

  // Calcular z-index basado en la posición Z (más cerca = mayor z-index)
  const zIndex = Math.round(position[2] * 100)

  return (
    <AnimatedGroup
      position={spring.position as unknown as THREE.Vector3}
      scale={spring.scale}
    >
      <Html
        transform
        distanceFactor={6}
        scale={0.5}
        style={{
          transition: 'opacity 0.4s ease, transform 0.4s ease',
          opacity: visible ? 1 : 0,
          pointerEvents: visible ? 'auto' : 'none',
        }}
        zIndexRange={[zIndex, zIndex]}
      >
        <div
          className={`product-card-3d ${!visible ? 'product-card-3d--hidden' : ''}`}
          onClick={(e) => {
            e.stopPropagation()
            if (visible) onClick(product, position)
          }}
        >
          <div className="product-card-3d__image-wrapper">
            {!imageLoaded && <div className="product-card-3d__image-placeholder" />}
            <img
              src={product.image_url}
              alt={product.name}
              className={`product-card-3d__image ${imageLoaded ? 'product-card-3d__image--loaded' : ''}`}
              loading="lazy"
              draggable={false}
              onLoad={() => setImageLoaded(true)}
            />
            {product.is_featured && (
              <span className="product-card-3d__badge">Destacado</span>
            )}
          </div>
          <div className="product-card-3d__info">
            <h3 className="product-card-3d__name">{product.name}</h3>
            <div className="product-card-3d__footer">
              <span className="product-card-3d__price">
                ${Number(product.price).toLocaleString('es-AR')}
              </span>
              <span className="product-card-3d__category">
                {translateCategory(product.category || '')}
              </span>
            </div>
          </div>
        </div>
      </Html>
    </AnimatedGroup>
  )
}
