import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export type RecurrenceInterval = 'daily' | 'weekly' | 'monthly' | 'yearly'

export interface RecurringTransaction {
  id: string
  title: string
  amount: number
  type: 'income' | 'expense'
  category_id: string | null
  interval: RecurrenceInterval
  start_date: string
  next_run_at: string
  occurrences_remaining: number | null
  user_id: string
  created_at: string
}

export const useRecurringTransactions = () => {
  const { user } = useAuth()
  const [recurring, setRecurring] = useState<RecurringTransaction[]>([])
  const [loading, setLoading] = useState(true)

  const fetchRecurring = async () => {
    if (!user) return
    try {
      const { data, error } = await supabase
        .from('recurring_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      setRecurring(data || [])
    } catch (error) {
      console.error('Error fetching recurring transactions:', error)
    }
  }

  const addRecurring = async (payload: Omit<RecurringTransaction, 'id' | 'user_id' | 'created_at' | 'next_run_at'>) => {
    if (!user) return
    try {
      const { data, error } = await supabase
        .from('recurring_transactions')
        .insert([{ ...payload, user_id: user.id, next_run_at: payload.start_date }])
        .select()
      if (error) throw error
      await fetchRecurring()
      return data?.[0]
    } catch (error) {
      console.error('Error adding recurring transaction:', error)
      throw error
    }
  }

  const updateRecurring = async (id: string, updates: Partial<RecurringTransaction>) => {
    try {
      const { error } = await supabase
        .from('recurring_transactions')
        .update(updates)
        .eq('id', id)
      if (error) throw error
      await fetchRecurring()
    } catch (error) {
      console.error('Error updating recurring transaction:', error)
      throw error
    }
  }

  const deleteRecurring = async (id: string) => {
    try {
      const { error } = await supabase
        .from('recurring_transactions')
        .delete()
        .eq('id', id)
      if (error) throw error
      await fetchRecurring()
    } catch (error) {
      console.error('Error deleting recurring transaction:', error)
      throw error
    }
  }

  useEffect(() => {
    if (user) {
      fetchRecurring().finally(() => setLoading(false))
    }
  }, [user])

  return {
    recurring,
    loading,
    fetchRecurring,
    addRecurring,
    updateRecurring,
    deleteRecurring
  }
}
