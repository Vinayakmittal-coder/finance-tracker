import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export interface Transaction {
  id: string
  amount: number
  description: string
  category_id: string
  type: 'income' | 'expense'
  payment_mode: 'cash' | 'upi' | 'card' | 'netbanking'
  date: string
  user_id: string
  created_at: string
  category?: {
    id: string
    name: string
    type: string
    color: string
  }
}

export interface Category {
  id: string
  name: string
  type: 'income' | 'expense'
  color: string
  is_default: boolean
  user_id: string
  created_at: string
}

export const useTransactions = () => {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTransactions = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('transactions')
        .select(`
          *,
          category:categories(id, name, type, color)
        `)
        .eq('user_id', user.id)
        .order('date', { ascending: false })

      if (error) throw error
      setTransactions(data || [])
    } catch (error) {
      console.error('Error fetching transactions:', error)
    }
  }

  const fetchCategories = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user.id)
        .order('name')

      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('transactions')
        .insert([{ ...transaction, user_id: user.id }])
        .select()

      if (error) throw error
      await fetchTransactions()
      return data[0]
    } catch (error) {
      console.error('Error adding transaction:', error)
      throw error
    }
  }

  const updateTransaction = async (id: string, updates: Partial<Transaction>) => {
    try {
      const { error } = await supabase
        .from('transactions')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      await fetchTransactions()
    } catch (error) {
      console.error('Error updating transaction:', error)
      throw error
    }
  }

  const deleteTransaction = async (id: string) => {
    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)

      if (error) throw error
      await fetchTransactions()
    } catch (error) {
      console.error('Error deleting transaction:', error)
      throw error
    }
  }

  const addCategory = async (category: Omit<Category, 'id' | 'user_id' | 'created_at' | 'is_default'>) => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('categories')
        .insert([{ ...category, user_id: user.id, is_default: false }])
        .select()

      if (error) throw error
      await fetchCategories()
      return data[0]
    } catch (error) {
      console.error('Error adding category:', error)
      throw error
    }
  }

  const deleteCategory = async (id: string, isDefault: boolean) => {
    if (!user || isDefault) return
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error
      await fetchCategories()
    } catch (error) {
      console.error('Error deleting category:', error)
      throw error
    }
  }

  useEffect(() => {
    if (user) {
      Promise.all([fetchTransactions(), fetchCategories()]).finally(() => setLoading(false))
    }
  }, [user])

  return {
    transactions,
    categories,
    loading,
    fetchTransactions,
    fetchCategories,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCategory,
    deleteCategory
  }
}