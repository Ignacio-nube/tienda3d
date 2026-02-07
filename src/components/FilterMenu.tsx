import type { Category } from '../lib/supabase'
import { translateCategory } from './CategoryFilters'
import PriceRangeSlider from './PriceRangeSlider'

interface FilterMenuProps {
  show: boolean
  categories: Category[]
  activeCategory: string | null
  onCategoryChange: (category: string | null) => void
  priceRange: [number, number]
  priceMinMax: [number, number]
  onPriceChange: (range: [number, number]) => void
  onClose: () => void
}

export default function FilterMenu({
  show,
  categories,
  activeCategory,
  onCategoryChange,
  priceRange,
  priceMinMax,
  onPriceChange,
  onClose,
}: FilterMenuProps) {
  return (
    <>
      {/* Overlay global para cerrar al hacer click fuera */}
      <div 
        className={`filter-menu-overlay ${show ? 'filter-menu-overlay--open' : ''}`} 
        onClick={onClose} 
      />
      
      {/* El menú real - Cartel flotante */}
      <div className={`filter-menu ${show ? 'filter-menu--open' : ''}`}>
        <div className="filter-menu__header">
          <h3 className="filter-menu__title">Filtros</h3>
          <button className="filter-menu__close-btn" onClick={onClose} aria-label="Cerrar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="filter-menu__content">
          <div className="filter-menu__section">
            <span className="filter-menu__label">Categorías</span>
            <div className="filter-menu__categories">
              <button
                className={`toolbar__chip ${activeCategory === null ? 'toolbar__chip--active' : ''}`}
                onClick={() => onCategoryChange(null)}
              >
                Todas
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`toolbar__chip ${activeCategory === cat.name ? 'toolbar__chip--active' : ''}`}
                  onClick={() => onCategoryChange(activeCategory === cat.name ? null : cat.name)}
                  style={{
                    '--chip-color': cat.color || '#6366f1',
                  } as React.CSSProperties}
                >
                  <span
                    className="toolbar__chip-dot"
                    style={{ background: cat.color || '#6366f1' }}
                  />
                  {translateCategory(cat.name)}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-menu__section">
            <span className="filter-menu__label">Rango de Precio</span>
            <PriceRangeSlider
              min={priceMinMax[0]}
              max={priceMinMax[1]}
              value={priceRange}
              onChange={(newRange) => onPriceChange(newRange)}
            />
          </div>
        </div>

        <div className="filter-menu__footer">
          <button className="filter-menu__apply-btn" onClick={onClose}>
            Aplicar Filtros
          </button>
        </div>
      </div>
    </>
  )
}
