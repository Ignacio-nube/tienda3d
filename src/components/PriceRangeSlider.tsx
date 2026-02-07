import { useState, useRef, useCallback } from 'react'

interface PriceRangeSliderProps {
  min: number
  max: number
  value: [number, number]
  onChange: (range: [number, number]) => void
}

export default function PriceRangeSlider({
  min,
  max,
  value,
  onChange,
}: PriceRangeSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState<'min' | 'max' | null>(null)

  const getPercent = useCallback(
    (val: number) => ((val - min) / (max - min)) * 100,
    [min, max]
  )

  const getValueFromX = useCallback(
    (clientX: number) => {
      if (!trackRef.current) return min
      const rect = trackRef.current.getBoundingClientRect()
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      // Redondear a enteros
      const raw = min + pct * (max - min)
      return Math.round(raw)
    },
    [min, max]
  )

  const handlePointerDown = useCallback(
    (thumb: 'min' | 'max') => (e: React.PointerEvent) => {
      e.preventDefault()
      setDragging(thumb)
      ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    },
    []
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging) return
      const newVal = getValueFromX(e.clientX)
      if (dragging === 'min') {
        onChange([Math.min(newVal, value[1] - 10), value[1]])
      } else {
        onChange([value[0], Math.max(newVal, value[0] + 10)])
      }
    },
    [dragging, getValueFromX, onChange, value]
  )

  const handlePointerUp = useCallback(() => {
    setDragging(null)
  }, [])

  const leftPct = getPercent(value[0])
  const rightPct = getPercent(value[1])

  return (
    <div className="price-slider">
      <div className="price-slider__labels">
        <span className="price-slider__label">${value[0].toLocaleString('es-AR')}</span>
        <span className="price-slider__separator">-</span>
        <span className="price-slider__label">${value[1].toLocaleString('es-AR')}</span>
      </div>
      <div
        ref={trackRef}
        className="price-slider__track"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <div className="price-slider__rail" />
        <div
          className="price-slider__fill"
          style={{
            left: `${leftPct}%`,
            width: `${rightPct - leftPct}%`,
          }}
        />
        <div
          className={`price-slider__thumb ${dragging === 'min' ? 'price-slider__thumb--active' : ''}`}
          style={{ left: `${leftPct}%` }}
          onPointerDown={handlePointerDown('min')}
          role="slider"
          aria-valuemin={min}
          aria-valuemax={value[1]}
          aria-valuenow={value[0]}
          aria-label="Precio minimo"
          tabIndex={0}
        />
        <div
          className={`price-slider__thumb ${dragging === 'max' ? 'price-slider__thumb--active' : ''}`}
          style={{ left: `${rightPct}%` }}
          onPointerDown={handlePointerDown('max')}
          role="slider"
          aria-valuemin={value[0]}
          aria-valuemax={max}
          aria-valuenow={value[1]}
          aria-label="Precio maximo"
          tabIndex={0}
        />
      </div>
    </div>
  )
}
