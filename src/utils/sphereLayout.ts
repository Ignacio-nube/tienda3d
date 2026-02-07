/**
 * Layout "mapa flotante" — distribuye productos en una grilla compacta
 * con efecto arco: las cards del centro estan mas cerca (Z mayor)
 * y se ven mas grandes, las de los bordes se alejan.
 */

export interface GridPoint {
  x: number
  y: number
  z: number
  /** Factor de escala por efecto arco (1 = centro, <1 = bordes) */
  arcScale: number
}

/**
 * Generador pseudo-aleatorio con seed para jitter estable.
 */
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

/**
 * Distribuye N puntos en una grilla compacta con efecto arco.
 * - Cards bien juntas (spacing reducido)
 * - El centro esta mas cerca de la camara (Z positivo)
 * - Escala mayor en el centro, menor en los bordes
 */
export function floatingGridLayout(count: number, isMobile: boolean = false): GridPoint[] {
  if (count === 0) return []
  if (count === 1) return [{ x: 0, y: 0, z: 0, arcScale: 1 }]

  const points: GridPoint[] = []

  // Ajustar grilla segun dispositivo
  const cols = isMobile 
    ? Math.ceil(Math.sqrt(count * 0.8)) 
    : Math.ceil(Math.sqrt(count * 1.6))
  const rows = Math.ceil(count / cols)

  // Espaciado ultra-compacto
  const spacingX = isMobile ? 1.05 : 1.65
  const spacingY = isMobile ? 1.25 : 1.85

  // Centrar la grilla
  const totalW = (cols - 1) * spacingX
  const totalH = (rows - 1) * spacingY
  const offsetX = totalW / 2
  const offsetY = totalH / 2

  // Radio maximo para calcular distancia al centro
  const maxRadius = Math.sqrt(offsetX * offsetX + offsetY * offsetY) || 1

  let idx = 0
  for (let row = 0; row < rows && idx < count; row++) {
    const itemsInRow = Math.min(cols, count - idx)
    const rowOffsetX = ((itemsInRow - 1) * spacingX) / 2

    for (let col = 0; col < itemsInRow && idx < count; col++) {
      const baseX = col * spacingX - rowOffsetX
      const baseY = offsetY - row * spacingY

      // Jitter organico sutil (menor en movil para mantener orden)
      const jitterFactor = isMobile ? 0.15 : 0.35
      const jx = (seededRandom(idx * 3) - 0.5) * jitterFactor
      const jy = (seededRandom(idx * 3 + 1) - 0.5) * (jitterFactor * 0.8)

      const x = baseX + jx
      const y = baseY + jy

      const dist = Math.sqrt(baseX * baseX + baseY * baseY) / maxRadius

      // Efecto arco: el centro sobresale hacia la camara
      // Reducimos el efecto si hay pocos items para que no se vea desproporcionado
      let arcDepth = isMobile ? 3.5 : 2.0
      if (count <= 5) arcDepth *= 0.3
      else if (count <= 12) arcDepth *= 0.6

      const arcZ = Math.cos(dist * Math.PI * 0.5) * arcDepth
      
      const jz = (seededRandom(idx * 3 + 2) - 0.5) * 0.2

      // Escala por arco: diferencia minima y adaptada a la cantidad de items
      let scaleRange: number
      let baseScale: number
      
      if (count <= 5) {
        // Muy pocos items: escala uniforme y un poco más pequeña para no agobiar
        scaleRange = 0.02
        baseScale = 0.88
      } else if (count <= 15) {
        // Pocos items: diferencia minima
        scaleRange = isMobile ? 0.08 : 0.06
        baseScale = isMobile ? 0.86 : 0.88
      } else {
        // Muchos items: diferencia sutil pero visible
        scaleRange = isMobile ? 0.12 : 0.10
        baseScale = isMobile ? 0.85 : 0.87
      }
      
      const arcScale = baseScale + scaleRange * Math.cos(dist * Math.PI * 0.5)

      points.push({ x, y, z: arcZ + jz, arcScale })
      idx++
    }
  }

  return points
}

export function calculatePositions(
  filteredProducts: { id: string }[],
  allProducts: { id: string }[],
  lastPositions: Map<string, [number, number, number]>,
  arcScales: Map<string, number>,
  isMobile: boolean = false
): Map<string, [number, number, number]> {
  const points = floatingGridLayout(filteredProducts.length, isMobile)
  const posMap = new Map<string, [number, number, number]>()

  filteredProducts.forEach((product, i) => {
    const point = points[i]
    const pos: [number, number, number] = [point.x, point.y, point.z]
    posMap.set(product.id, pos)
    lastPositions.set(product.id, pos)
    arcScales.set(product.id, point.arcScale)
  })

  allProducts.forEach((p) => {
    if (!posMap.has(p.id)) {
      const lastPos = lastPositions.get(p.id)
      posMap.set(p.id, lastPos || [0, 0, 0])
      if (!arcScales.has(p.id)) arcScales.set(p.id, 0.7)
    }
  })

  return posMap
}
