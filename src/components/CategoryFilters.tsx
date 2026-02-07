import type { Category } from '../lib/supabase'

const CATEGORY_TRANSLATIONS: Record<string, string> = {
  Electronics: 'Electrónica',
  Fashion: 'Moda',
  Home: 'Hogar',
  Sports: 'Deportes',
  Art: 'Arte',
  Accessories: 'Accesorios',
  Furniture: 'Muebles',
  Decor: 'Decoración',
  Lifestyle: 'Estilo de Vida',
  Games: 'Juegos',
}

export function translateCategory(name: string): string {
  return CATEGORY_TRANSLATIONS[name] || name
}

interface CategoryFiltersProps {
  categories: Category[]
  activeCategory: string | null
  onCategoryChange: (category: string | null) => void
}

export default function CategoryFilters({
  categories,
  activeCategory,
  onCategoryChange,
}: CategoryFiltersProps) {
  return (
    <div className="category-filters">
      <button
        className={`category-chip ${activeCategory === null ? 'category-chip--active' : ''}`}
        onClick={() => onCategoryChange(null)}
        style={
          activeCategory === null
            ? { background: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.4)' }
            : undefined
        }
      >
        Todas
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          className={`category-chip ${activeCategory === cat.name ? 'category-chip--active' : ''}`}
          onClick={() =>
            onCategoryChange(activeCategory === cat.name ? null : cat.name)
          }
          style={{
            '--cat-color': cat.color || '#6366f1',
            borderColor:
              activeCategory === cat.name
                ? cat.color || '#6366f1'
                : 'rgba(255,255,255,0.1)',
            background:
              activeCategory === cat.name
                ? `${cat.color || '#6366f1'}22`
                : undefined,
          } as React.CSSProperties}
        >
          <span
            className="category-chip__dot"
            style={{ background: cat.color || '#6366f1' }}
          />
          {translateCategory(cat.name)}
        </button>
      ))}
    </div>
  )
}
