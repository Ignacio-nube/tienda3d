import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Missing Supabase environment variables. Please check your .env file.')
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '')

export interface Product {
  id: string
  name: string
  description: string | null
  price: number
  image_url: string
  category: string | null
  stock: number | null
  is_featured: boolean | null
  is_active: boolean | null
  metadata: Record<string, unknown> | null
  created_at: string | null
  updated_at: string | null
  category_id: string | null
}

export interface Category {
  id: string
  name: string
  slug: string
  color: string | null
  created_at: string | null
}

export interface OrderItem {
  product_id: string
  name: string
  price: number
  quantity: number
  image_url: string
}
