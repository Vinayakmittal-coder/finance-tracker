import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          name: string
          type: 'income' | 'expense'
          color: string
          is_default: boolean
          user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          type: 'income' | 'expense'
          color: string
          is_default?: boolean
          user_id: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: 'income' | 'expense'
          color?: string
          is_default?: boolean
          user_id?: string
          created_at?: string
        }
      }
      transactions: {
        Row: {
          id: string
          amount: number
          description: string
          category_id: string
          type: 'income' | 'expense'
          date: string
          user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          amount: number
          description: string
          category_id: string
          type: 'income' | 'expense'
          date: string
          user_id: string
          created_at?: string
        }
        Update: {
          id?: string
          amount?: number
          description?: string
          category_id?: string
          type?: 'income' | 'expense'
          date?: string
          user_id?: string
          created_at?: string
        }
      }
    }
  }
}