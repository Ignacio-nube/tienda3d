import { useState } from 'react'
import type { Product } from '../lib/supabase'
import { useCart } from '../hooks/useCart'
import { translateCategory } from './CategoryFilters'

interface ProductDetailProps {
  product: Product
  onClose: () => void
}

export default function ProductDetail({ product, onClose }: ProductDetailProps) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  const handleAdd = () => {
    addItem(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <div className="product-detail-overlay" onClick={onClose}>
      <div
        className="product-detail"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="product-detail__close" onClick={onClose} aria-label="Cerrar">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="product-detail__content">
          <div className="product-detail__image-container">
            <img
              src={product.image_url}
              alt={product.name}
              className="product-detail__image"
            />
            {product.is_featured && (
              <span className="product-detail__badge">Destacado</span>
            )}
          </div>

          <div className="product-detail__info">
            <span className="product-detail__category">{translateCategory(product.category || '')}</span>
            <h2 className="product-detail__name">{product.name}</h2>
            <p className="product-detail__description">
              {product.description || 'Sin descripción disponible.'}
            </p>

            <div className="product-detail__meta">
              <div className="product-detail__price-block">
                <span className="product-detail__price-label">Precio</span>
                <span className="product-detail__price">
                  ${Number(product.price).toLocaleString('es-AR')}
                </span>
              </div>
              <div className="product-detail__stock-block">
                <span className="product-detail__stock-label">Stock</span>
                <span
                  className={`product-detail__stock ${
                    (product.stock || 0) > 0
                      ? 'product-detail__stock--available'
                      : 'product-detail__stock--out'
                  }`}
                >
                  {(product.stock || 0) > 0
                    ? `${product.stock} disponibles`
                    : 'Agotado'}
                </span>
              </div>
            </div>

            <button
              className={`product-detail__add-btn ${added ? 'product-detail__add-btn--added' : ''}`}
              onClick={handleAdd}
              disabled={(product.stock || 0) <= 0}
            >
              {added
                ? 'Agregado al carrito'
                : (product.stock || 0) > 0
                  ? 'Agregar al carrito'
                  : 'Sin stock'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
