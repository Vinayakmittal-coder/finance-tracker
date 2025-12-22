import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export type UdhaariType = 'lend' | 'borrow'
export type UdhaariStatus = 'open' | 'partial' | 'settled'

export interface UdhaariEntry {
  id: string
  counterparty: string
  amount: number
  type: UdhaariType
  status: UdhaariStatus
  due_date: string | null
  note: string | null
  user_id: string
  created_at: string
}

export const useUdhaari = () => {
  const { user } = useAuth()
  const [entries, setEntries] = useState<UdhaariEntry[]>([])
  const [loading, setLoading] = useState(true)

  const fetchEntries = async () => {
    if (!user) return
    try {
      const { data, error } = await supabase
        .from('udhaari')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      setEntries(data || [])
    } catch (error) {
      console.error('Error fetching udhaari:', error)
    }
  }

  const addEntry = async (payload: Omit<UdhaariEntry, 'id' | 'user_id' | 'created_at' | 'status'> & { status?: UdhaariStatus }) => {
    if (!user) return
    try {
      const { data, error } = await supabase
        .from('udhaari')
        .insert([{ ...payload, status: payload.status ?? 'open', user_id: user.id }])
        .select()
      if (error) throw error
      await fetchEntries()
      return data?.[0]
    } catch (error) {
      console.error('Error adding udhaari:', error)
      throw error
    }
  }

  const updateEntry = async (id: string, updates: Partial<UdhaariEntry>) => {
    try {
      const { error } = await supabase
        .from('udhaari')
        .update(updates)
        .eq('id', id)
      if (error) throw error
      await fetchEntries()
    } catch (error) {
      console.error('Error updating udhaari:', error)
      throw error
    }
  }

  const deleteEntry = async (id: string) => {
    try {
      const { error } = await supabase
        .from('udhaari')
        .delete()
        .eq('id', id)
      if (error) throw error
      await fetchEntries()
    } catch (error) {
      console.error('Error deleting udhaari:', error)
      throw error
    }
  }

  useEffect(() => {
    if (user) {
      fetchEntries().finally(() => setLoading(false))
    }
  }, [user])

  return {
    entries,
    loading,
    fetchEntries,
    addEntry,
    updateEntry,
    deleteEntry
  }
}
