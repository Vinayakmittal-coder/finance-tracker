import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export type SavingsStatus = 'active' | 'completed' | 'archived'

export interface SavingsGoal {
  id: string
  title: string
  target_amount: number
  current_amount: number
  deadline: string | null
  status: SavingsStatus
  user_id: string
  created_at: string
}

export const useSavingsGoals = () => {
  const { user } = useAuth()
  const [goals, setGoals] = useState<SavingsGoal[]>([])
  const [loading, setLoading] = useState(true)

  const fetchGoals = async () => {
    if (!user) return
    try {
      const { data, error } = await supabase
        .from('savings_goals')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setGoals(data || [])
    } catch (error) {
      console.error('Error fetching savings goals:', error)
    }
  }

  const addGoal = async (goal: Omit<SavingsGoal, 'id' | 'user_id' | 'created_at' | 'status' | 'current_amount'>) => {
    if (!user) return
    try {
      const { data, error } = await supabase
        .from('savings_goals')
        .insert([{ ...goal, user_id: user.id, status: 'active', current_amount: 0 }])
        .select()

      if (error) throw error
      await fetchGoals()
      return data?.[0]
    } catch (error) {
      console.error('Error adding savings goal:', error)
      throw error
    }
  }

  const updateGoal = async (id: string, updates: Partial<SavingsGoal>) => {
    try {
      const { error } = await supabase
        .from('savings_goals')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      await fetchGoals()
    } catch (error) {
      console.error('Error updating savings goal:', error)
      throw error
    }
  }

  const deleteGoal = async (id: string) => {
    try {
      const { error } = await supabase
        .from('savings_goals')
        .delete()
        .eq('id', id)

      if (error) throw error
      await fetchGoals()
    } catch (error) {
      console.error('Error deleting savings goal:', error)
      throw error
    }
  }

  useEffect(() => {
    if (user) {
      fetchGoals().finally(() => setLoading(false))
    }
  }, [user])

  return {
    goals,
    loading,
    fetchGoals,
    addGoal,
    updateGoal,
    deleteGoal
  }
}
