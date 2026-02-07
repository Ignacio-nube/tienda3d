import { useState, useRef, useEffect } from 'react'
import { useCart } from '../hooks/useCart'
import type { Category } from '../lib/supabase'
import { translateCategory } from './CategoryFilters'
import PriceRangeSlider from './PriceRangeSlider'

interface HeaderProps {
  searchQuery: string
  onSearch: (query: string) => void
  categories: Category[]
  activeCategory: string | null
  onCategoryChange: (category: string | null) => void
  priceRange: [number, number]
  priceMinMax: [number, number]
  onPriceChange: (range: [number, number]) => void
  filteredCount: number
  totalCount: number
}

export default function Header({
  searchQuery,
  onSearch,
  categories,
  activeCategory,
  onCategoryChange,
  priceRange,
  priceMinMax,
  onPriceChange,
  filteredCount,
  totalCount,
}: HeaderProps) {
  const { totalItems, toggleCart } = useCart()
  const [showFilters, setShowFilters] = useState(false)
  const filterRef = useRef<HTMLDivElement>(null)

  const hasActiveFilters = activeCategory !== null || priceRange[0] !== priceMinMax[0] || priceRange[1] !== priceMinMax[1]
  const hasAnyFilter = searchQuery || hasActiveFilters

  // Close filters when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(event.target as Node) && showFilters) {
        // Check if click was on the toggle button (which is outside ref in current structure)
        // A better way is to include the toggle in the ref or handle it separately.
        // For simplicity, let's keep it simple. If user clicks on the toggle again, it toggles via onClick.
        // We just need to make sure we don't close it immediately if the click target was the toggle button.
        const target = event.target as Element;
        if (!target.closest('.glass-filter-btn')) {
             setShowFilters(false)
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showFilters]);


  return (
    <header className="glass-toolbar">
      <div className="glass-toolbar__content">
        {/* Logo Section */}
        <div className="glass-toolbar__logo">
          <div className="glass-toolbar__logo-icon"></div>
          <span className="glass-toolbar__logo-text">Esfera</span>
        </div>

        {/* Center: Search & Filter Toggle */}
        <div className="glass-toolbar__center">
          <div className="glass-search">
            <svg className="glass-search__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              className="glass-search__input"
              placeholder="Buscar productos..."
              value={searchQuery}
              onChange={(e) => onSearch(e.target.value)}
            />
            {searchQuery && (
              <button className="glass-search__clear" onClick={() => onSearch('')}>
                ×
              </button>
            )}
          </div>

          <button 
            className={`glass-filter-btn ${showFilters ? 'glass-filter-btn--active' : ''} ${hasActiveFilters ? 'glass-filter-btn--has-filters' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
            aria-label="Filtros"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="21" x2="4" y2="14" />
              <line x1="4" y1="10" x2="4" y2="3" />
              <line x1="12" y1="21" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12" y2="3" />
              <line x1="20" y1="21" x2="20" y2="16" />
              <line x1="20" y1="12" x2="20" y2="3" />
              <line x1="2" y1="14" x2="6" y2="14" />
              <line x1="10" y1="8" x2="14" y2="8" />
              <line x1="18" y1="16" x2="22" y2="16" />
            </svg>
            <span className="glass-filter-btn__label">Filtros</span>
            {hasActiveFilters && <div className="glass-filter-btn__dot" />}
          </button>
        </div>

        {/* Right: Cart & Stats */}
        <div className="glass-toolbar__right">
          {hasAnyFilter && (
            <span className="glass-toolbar__stats">
              {filteredCount} / {totalCount}
            </span>
          )}
          
          <button className="glass-cart-btn" onClick={toggleCart}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 01-8 0" />
            </svg>
            {totalItems > 0 && <span className="glass-cart-btn__badge">{totalItems}</span>}
          </button>
        </div>
      </div>

      {/* Expandable Filter Panel (Overlay) */}
      <div 
        ref={filterRef}
        className={`glass-filters-panel ${showFilters ? 'glass-filters-panel--open' : ''}`}
      >
        <div className="glass-filters-panel__content">
          <div className="glass-filters-section">
            <h4 className="glass-filters-title">Categorías</h4>
            <div className="glass-chips">
              <button
                className={`glass-chip ${activeCategory === null ? 'glass-chip--active' : ''}`}
                onClick={() => onCategoryChange(null)}
              >
                Todas
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`glass-chip ${activeCategory === cat.name ? 'glass-chip--active' : ''}`}
                  onClick={() => onCategoryChange(activeCategory === cat.name ? null : cat.name)}
                >
                  <span
                    className="glass-chip__dot"
                    style={{ background: cat.color || '#6366f1' }}
                  />
                  {translateCategory(cat.name)}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-filters-section glass-filters-section--price">
            <h4 className="glass-filters-title">Precio</h4>
            <PriceRangeSlider
              min={priceMinMax[0]}
              max={priceMinMax[1]}
              value={priceRange}
              onChange={onPriceChange}
            />
          </div>
        </div>
      </div>
    </header>
  )
}
