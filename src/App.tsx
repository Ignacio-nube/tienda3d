import { useState, useMemo, useCallback, useEffect } from 'react'
import { useProducts } from './hooks/useProducts'
import { useCategories } from './hooks/useCategories'
import CartProvider from './components/CartProvider'
import Header from './components/Header'
import ProductSphere from './components/ProductSphere'
import ProductDetail from './components/ProductDetail'
import CartSidebar from './components/CartSidebar'
import type { Product } from './lib/supabase'

function AppContent() {
  const { products, loading, error } = useProducts()
  const { categories } = useCategories()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [priceRange, setPriceRange] = useState<[number, number] | null>(null)

  // Calcular min/max de precios
  const priceMinMax = useMemo<[number, number]>(() => {
    if (products.length === 0) return [0, 100000]
    const prices = products.map((p) => Number(p.price))
    const mn = Math.floor(Math.min(...prices))
    const mx = Math.ceil(Math.max(...prices))
    return [mn, mx]
  }, [products])

  // Inicializar rango cuando llegan productos
  useEffect(() => {
    if (products.length > 0 && priceRange === null) {
      setPriceRange(priceMinMax)
    }
  }, [products, priceMinMax, priceRange])

  // Rango efectivo (usa priceMinMax si todavia no se inicializo)
  const activePriceRange = priceRange ?? priceMinMax

  // Filtrar productos por busqueda, categoria y precio
  const filteredIds = useMemo(() => {
    const ids = new Set<string>()
    products.forEach((product) => {
      const matchesSearch =
        !searchQuery ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.description || '').toLowerCase().includes(searchQuery.toLowerCase())

      const matchesCategory =
        !activeCategory || product.category === activeCategory

      const price = Number(product.price)
      const matchesPrice =
        price >= activePriceRange[0] && price <= activePriceRange[1]

      if (matchesSearch && matchesCategory && matchesPrice) {
        ids.add(product.id)
      }
    })
    return ids
  }, [products, searchQuery, activeCategory, activePriceRange])

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query)
  }, [])

  const handleCategoryChange = useCallback((category: string | null) => {
    setActiveCategory(category)
  }, [])

  const handlePriceChange = useCallback((range: [number, number]) => {
    setPriceRange(range)
  }, [])

  const handleProductClick = useCallback((product: Product) => {
    setSelectedProduct(product)
  }, [])

  const handleCloseDetail = useCallback(() => {
    setSelectedProduct(null)
    // Reset camera when closing detail
    if ((window as any).resetEsferaView) {
      (window as any).resetEsferaView()
    }
  }, [])

  const isFiltered = activeCategory !== null || searchQuery !== '' || (priceRange !== null && (priceRange[0] !== priceMinMax[0] || priceRange[1] !== priceMinMax[1]))

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Cargando productos...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="loading-screen">
        <p className="loading-error">Error: {error}</p>
      </div>
    )
  }

  return (
    <div className="app">
      <Header
        searchQuery={searchQuery}
        onSearch={handleSearch}
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={handleCategoryChange}
        priceRange={activePriceRange}
        priceMinMax={priceMinMax}
        onPriceChange={handlePriceChange}
        filteredCount={filteredIds.size}
        totalCount={products.length}
      />

      <ProductSphere
        products={products}
        filteredIds={filteredIds}
        onProductClick={handleProductClick}
        isFiltered={isFiltered}
      />

      {selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          onClose={handleCloseDetail}
        />
      )}

      <CartSidebar />
    </div>
  )
}

export default function App() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  )
}
