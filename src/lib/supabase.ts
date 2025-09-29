import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface User {
  id: string
  registration_number: string
  name: string
  contact: string
  location: string
  id_card_image_url?: string
  is_verified: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  product_details: string
  delivery_location: string
  customer_details: {
    name: string
    contact: string
    additional_info?: string
  }
  deliverer_id?: string
  status: string
  created_at: string
  accepted_at?: string
  completed_at?: string
}

export interface Chat {
  id: string
  order_id: string
  sender_id: string
  message: string
  created_at: string
}
