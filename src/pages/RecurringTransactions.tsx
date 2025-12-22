import React, { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { format, addDays, addMonths, addYears } from 'date-fns'
import { RefreshCw, Plus, Trash2, Play } from 'lucide-react'
import { Layout } from '../components/Layout'
import { Card, CardContent, CardHeader } from '../components/Card'
import { Button } from '../components/Button'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { useRecurringTransactions, RecurringTransaction, RecurrenceInterval } from '../hooks/useRecurringTransactions'
import { useTransactions } from '../hooks/useTransactions'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

interface RecurringForm {
  title: string
  amount: number
  type: 'income' | 'expense'
  category_id: string
  interval: RecurrenceInterval
  start_date: string
  occurrences_remaining?: number | null
}

const nextDate = (current: Date, interval: RecurrenceInterval) => {
  switch (interval) {
    case 'daily':
      return addDays(current, 1)
    case 'weekly':
      return addDays(current, 7)
    case 'monthly':
      return addMonths(current, 1)
    case 'yearly':
      return addYears(current, 1)
    default:
      return current
  }
}

export const RecurringTransactions: React.FC = () => {
  const { recurring, loading, addRecurring, updateRecurring, deleteRecurring } = useRecurringTransactions()
  const { categories } = useTransactions()
  const { user } = useAuth()
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<RecurringForm>({
    defaultValues: {
      type: 'expense',
      interval: 'monthly',
      start_date: new Date().toISOString().split('T')[0]
    }
  })

  const categorized = useMemo(() => {
    const byId = new Map(categories.map((c) => [c.id, c]))
    return recurring.map((r) => ({ ...r, category: byId.get(r.category_id || '') }))
  }, [recurring, categories])

  const handleAdd = async (data: RecurringForm) => {
    setSaving(true)
    try {
      await addRecurring({
        title: data.title,
        amount: Number(data.amount),
        type: data.type,
        category_id: data.category_id,
        interval: data.interval,
        start_date: data.start_date,
        occurrences_remaining: data.occurrences_remaining ?? null
      })
      reset()
    } catch (error) {
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const runOnce = async (item: RecurringTransaction) => {
    if (!user) return
    if (item.occurrences_remaining === 0) return
    try {
      // create transaction immediately
      const { error } = await supabase
        .from('transactions')
        .insert([{
          amount: item.amount,
          description: item.title,
          category_id: item.category_id,
          type: item.type,
          date: new Date().toISOString().split('T')[0],
          payment_mode: 'cash',
          user_id: user.id
        }])
      if (error) throw error

      const remaining = item.occurrences_remaining === null ? null : Math.max(item.occurrences_remaining - 1, 0)
      const next = nextDate(new Date(item.next_run_at), item.interval)
      await updateRecurring(item.id, {
        next_run_at: format(next, 'yyyy-MM-dd'),
        occurrences_remaining: remaining
      })
    } catch (err) {
      console.error('Error generating transaction', err)
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-3xl font-bold text-ink-800 dark:text-white">Recurring Transactions</h1>
            <p className="text-ink-500 dark:text-ink-200 mt-1">Schedule automatic incomes/expenses and run due items.</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-ink-800 dark:text-white flex items-center gap-2">
              <Plus className="h-5 w-5" /> Add Recurring
            </h3>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(handleAdd)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Title</label>
                <input
                  type="text"
                  {...register('title', { required: 'Title is required' })}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('amount', { required: 'Amount is required', min: 0.01 })}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Type</label>
                <select
                  {...register('type', { required: true })}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Category</label>
                <select
                  {...register('category_id', { required: true })}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                >
                  <option value="">Select</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Interval</label>
                <select
                  {...register('interval', { required: true })}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Start Date</label>
                <input
                  type="date"
                  {...register('start_date', { required: true })}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Occurrences (optional)</label>
                <input
                  type="number"
                  {...register('occurrences_remaining', { setValueAs: (value) => value === '' || value === null ? null : Number(value) })}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" loading={saving} className="w-full">Create</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-ink-800 dark:text-white">Scheduled</h3>
              <div className="text-sm text-ink-500 dark:text-ink-200">{recurring.length} entries</div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {recurring.length === 0 ? (
              <div className="p-6 text-center text-ink-500 dark:text-ink-200">No recurring transactions yet.</div>
            ) : (
              <div className="divide-y divide-white/40 dark:divide-white/10">
                {categorized.map((item) => {
                  const nextLabel = format(new Date(item.next_run_at), 'MMM dd, yyyy')
                  const occLabel = item.occurrences_remaining === null ? '∞' : item.occurrences_remaining
                  return (
                    <div key={item.id} className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex-1 space-y-1">
                        <p className="text-ink-800 dark:text-white font-semibold">{item.title}</p>
                        <p className="text-sm text-ink-500 dark:text-ink-200">
                          {item.type === 'income' ? '+' : '-'}₹{item.amount.toFixed(2)} • {item.interval} • Next: {nextLabel}
                        </p>
                        <p className="text-xs text-ink-500 dark:text-ink-200">Category: {item.category?.name || '—'} • Remaining: {occLabel}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => runOnce(item)}
                          className="flex items-center"
                          disabled={item.occurrences_remaining === 0}
                        >
                          <Play className="h-4 w-4 mr-1" /> Run
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => updateRecurring(item.id, { next_run_at: format(nextDate(new Date(item.next_run_at), item.interval), 'yyyy-MM-dd') })}>
                          <RefreshCw className="h-4 w-4 mr-1" /> Skip
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => deleteRecurring(item.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
