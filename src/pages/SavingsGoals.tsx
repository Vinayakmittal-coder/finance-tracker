import React, { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { format, differenceInDays } from 'date-fns'
import { PiggyBank, Plus, Trash2, CheckCircle2 } from 'lucide-react'
import { Layout } from '../components/Layout'
import { Card, CardContent, CardHeader } from '../components/Card'
import { Button } from '../components/Button'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { useSavingsGoals, SavingsGoal } from '../hooks/useSavingsGoals'

interface GoalForm {
  title: string
  target_amount: number
  deadline: string
}

export const SavingsGoals: React.FC = () => {
  const { goals, loading, addGoal, updateGoal, deleteGoal } = useSavingsGoals()
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<GoalForm>({
    defaultValues: {
      title: '',
      target_amount: 0,
      deadline: ''
    }
  })

  const totals = useMemo(() => {
    const active = goals.filter((g) => g.status === 'active')
    const target = active.reduce((s, g) => s + g.target_amount, 0)
    const current = active.reduce((s, g) => s + g.current_amount, 0)
    return { target, current, remaining: Math.max(target - current, 0) }
  }, [goals])

  const handleAdd = async (data: GoalForm) => {
    setSaving(true)
    try {
      await addGoal({
        title: data.title,
        target_amount: Number(data.target_amount),
        deadline: data.deadline || null
      })
      reset()
    } catch (error) {
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateAmount = async (goal: SavingsGoal, amount: number) => {
    if (Number.isNaN(amount)) return
    await updateGoal(goal.id, {
      current_amount: amount,
      status: amount >= goal.target_amount ? 'completed' : 'active'
    })
  }

  const handleDelete = async (id: string) => {
    const ok = window.confirm('Delete this savings goal?')
    if (!ok) return
    await deleteGoal(id)
  }

  const progressPercent = (goal: SavingsGoal) => {
    if (!goal.target_amount) return 0
    return Math.min(Math.round((goal.current_amount / goal.target_amount) * 100), 100)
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
            <h1 className="text-3xl font-bold text-ink-800 dark:text-white">Savings Goals</h1>
            <p className="text-ink-500 dark:text-ink-200 mt-1">Track progress, remaining amounts, and deadlines.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card hover className="lg:col-span-1">
            <CardHeader>
              <h3 className="text-lg font-semibold text-ink-800 dark:text-white flex items-center gap-2">
                <Plus className="h-5 w-5" /> New Goal
              </h3>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(handleAdd)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-ink-700 dark:text-ink-200 mb-1">Title</label>
                  <input
                    type="text"
                    {...register('title', { required: 'Title is required' })}
                    className="w-full px-4 py-3 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="e.g. Emergency Fund"
                  />
                  {errors.title && <p className="text-sm text-red-500 mt-1">{errors.title.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-700 dark:text-ink-200 mb-1">Target Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('target_amount', { required: 'Target is required', min: 1 })}
                    className="w-full px-4 py-3 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="50000"
                  />
                  {errors.target_amount && <p className="text-sm text-red-500 mt-1">{errors.target_amount.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-700 dark:text-ink-200 mb-1">Deadline (optional)</label>
                  <input
                    type="date"
                    {...register('deadline')}
                    className="w-full px-4 py-3 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <Button type="submit" loading={saving} className="w-full">Add Goal</Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 grid grid-cols-1 gap-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card hover>
                <CardContent className="p-5">
                  <p className="text-sm text-ink-500 dark:text-ink-200">Total Target</p>
                  <p className="text-3xl font-bold text-ink-800 dark:text-white">₹{totals.target.toFixed(2)}</p>
                </CardContent>
              </Card>
              <Card hover>
                <CardContent className="p-5">
                  <p className="text-sm text-ink-500 dark:text-ink-200">Saved</p>
                  <p className="text-3xl font-bold text-green-500">₹{totals.current.toFixed(2)}</p>
                </CardContent>
              </Card>
              <Card hover>
                <CardContent className="p-5">
                  <p className="text-sm text-ink-500 dark:text-ink-200">Remaining</p>
                  <p className="text-3xl font-bold text-primary-600">₹{totals.remaining.toFixed(2)}</p>
                </CardContent>
              </Card>
            </div>

            {goals.length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center text-ink-500 dark:text-ink-200">
                  No goals yet. Add your first savings goal.
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {goals.map((goal) => {
                  const progress = progressPercent(goal)
                  const remaining = Math.max(goal.target_amount - goal.current_amount, 0)
                  const daysLeft = goal.deadline ? differenceInDays(new Date(goal.deadline), new Date()) : null
                  const isCompleted = goal.status === 'completed'

                  return (
                    <Card key={goal.id} hover>
                      <CardHeader className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <PiggyBank className="h-5 w-5 text-primary-600" />
                            <h3 className="text-lg font-semibold text-ink-800 dark:text-white">{goal.title}</h3>
                            {isCompleted && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                          </div>
                          {goal.deadline && (
                            <p className="text-xs text-ink-500 dark:text-ink-200 mt-1">Target by {format(new Date(goal.deadline), 'MMM dd, yyyy')} {daysLeft !== null ? `(${daysLeft} days left)` : ''}</p>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete(goal.id)}
                          className="p-1 text-ink-400 hover:text-red-500"
                          aria-label="Delete goal"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between text-sm text-ink-500 dark:text-ink-200">
                          <span>Saved: ₹{goal.current_amount.toFixed(2)}</span>
                          <span>Target: ₹{goal.target_amount.toFixed(2)}</span>
                        </div>
                        <div className="w-full h-3 bg-surface-200 dark:bg-white/5 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${isCompleted ? 'bg-green-500' : 'bg-primary-600'}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-sm text-ink-600 dark:text-ink-200">
                          <span>Remaining: ₹{remaining.toFixed(2)}</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Update saved amount (₹)</label>
                          <input
                            type="number"
                            defaultValue={goal.current_amount}
                            onBlur={(e) => handleUpdateAmount(goal, Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
