import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { format } from 'date-fns'
import { Check, Plus, Trash2 } from 'lucide-react'
import { Layout } from '../components/Layout'
import { Card, CardContent, CardHeader } from '../components/Card'
import { Button } from '../components/Button'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { useUdhaari } from '../hooks/useUdhaari'

interface UdhaariForm {
  counterparty: string
  amount: number
  note?: string
  due_date?: string
  type: 'lend' | 'borrow'
  status?: 'open' | 'partial' | 'settled'
}

export const Udhaari: React.FC = () => {
  const { entries, loading, addEntry, updateEntry, deleteEntry } = useUdhaari()
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<UdhaariForm>({
    defaultValues: {
      type: 'lend',
      status: 'open',
      due_date: new Date().toISOString().split('T')[0]
    }
  })

  const handleAdd = async (data: UdhaariForm) => {
    setSaving(true)
    try {
      await addEntry({
        counterparty: data.counterparty,
        amount: Number(data.amount),
        note: data.note,
        due_date: data.due_date,
        type: data.type,
        status: data.status ?? 'open'
      })
      reset({ type: 'lend', status: 'open', due_date: new Date().toISOString().split('T')[0] })
    } catch (error) {
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const toggleStatus = async (id: string, current: 'open' | 'partial' | 'settled') => {
    const next = current === 'settled' ? 'open' : 'settled'
    await updateEntry(id, { status: next })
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
            <h1 className="text-3xl font-bold text-ink-800 dark:text-white">Udhaari Tracker</h1>
            <p className="text-ink-500 dark:text-ink-200 mt-1">Track who owes you and what you owe others.</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-ink-800 dark:text-white flex items-center gap-2">
              <Plus className="h-5 w-5" /> Add Entry
            </h3>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(handleAdd)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Name</label>
                <input
                  type="text"
                  {...register('counterparty', { required: 'Name is required' })}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                {errors.counterparty && <p className="text-sm text-red-500">{errors.counterparty.message}</p>}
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
                <label className="text-sm text-ink-500 dark:text-ink-200">Due Date</label>
                <input
                  type="date"
                  {...register('due_date')}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Note</label>
                <input
                  type="text"
                  {...register('note')}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Type</label>
                <select
                  {...register('type', { required: true })}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                >
                  <option value="lend">I Lent</option>
                  <option value="borrow">I Borrowed</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Status</label>
                <select
                  {...register('status')}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                >
                  <option value="open">Open</option>
                  <option value="partial">Partial</option>
                  <option value="settled">Settled</option>
                </select>
              </div>
              <div className="flex items-end">
                <Button type="submit" loading={saving} className="w-full">Add</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-ink-800 dark:text-white">Entries</h3>
              <div className="text-sm text-ink-500 dark:text-ink-200">{entries.length} total</div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {entries.length === 0 ? (
              <div className="p-6 text-center text-ink-500 dark:text-ink-200">Nothing tracked yet.</div>
            ) : (
              <div className="divide-y divide-white/40 dark:divide-white/10">
                {entries.map((item) => (
                  <div key={item.id} className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1 space-y-1">
                      <p className="text-ink-800 dark:text-white font-semibold">{item.counterparty}</p>
                      <p className="text-sm text-ink-500 dark:text-ink-200">
                        {item.type === 'lend' ? 'You lent' : 'You borrowed'} ₹{item.amount.toFixed(2)}
                        {item.due_date ? ` • Due: ${format(new Date(item.due_date), 'MMM dd, yyyy')}` : ''}
                        {` • Status: ${item.status}`}
                      </p>
                      {item.note && <p className="text-xs text-ink-500 dark:text-ink-200">{item.note}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant={item.status === 'settled' ? 'secondary' : 'success'}
                        size="sm"
                        onClick={() => toggleStatus(item.id, item.status)}
                        className="flex items-center"
                      >
                        <Check className="h-4 w-4 mr-1" /> {item.status === 'settled' ? 'Reopen' : 'Mark Settled'}
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => deleteEntry(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
