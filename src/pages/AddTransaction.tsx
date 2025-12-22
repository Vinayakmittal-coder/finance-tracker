import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Plus } from 'lucide-react'
import { useTransactions } from '../hooks/useTransactions'
import { Layout } from '../components/Layout'
import { Card, CardHeader, CardContent } from '../components/Card'
import { Button } from '../components/Button'
import { LoadingSpinner } from '../components/LoadingSpinner'

interface TransactionForm {
  amount: number
  description: string
  category_id: string
  type: 'income' | 'expense'
  payment_mode: 'cash' | 'upi' | 'card' | 'netbanking'
  date: string
}

export const AddTransaction: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const { categories, addTransaction } = useTransactions()
  const navigate = useNavigate()
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<TransactionForm>({
    defaultValues: {
      type: 'expense',
      payment_mode: 'cash',
      date: new Date().toISOString().split('T')[0]
    }
  })

  const transactionType = watch('type')
  const filteredCategories = categories.filter(cat => cat.type === transactionType)

  const onSubmit = async (data: TransactionForm) => {
    setLoading(true)
    try {
      await addTransaction(data)
      reset()
      navigate('/dashboard')
    } catch (error) {
      console.error('Error adding transaction:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-ink-800 dark:text-white">Add Transaction</h1>
          <p className="text-ink-500 dark:text-ink-200 mt-1">Record a new income or expense transaction</p>
        </div>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold flex items-center">
              <Plus className="mr-2 h-5 w-5" />
              New Transaction
            </h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type
                  </label>
                  <select
                    {...register('type', { required: 'Type is required' })}
                    className="w-full px-4 py-3 border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                  {errors.type && (
                    <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 dark:text-ink-200 mb-2">
                    Amount
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ink-500">₹</span>
                    <input
                      type="number"
                      step="0.01"
                      {...register('amount', { 
                        required: 'Amount is required', 
                        min: { value: 0.01, message: 'Amount must be greater than 0' }
                      })}
                      className="w-full pl-8 pr-4 py-3 border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                      placeholder="0.00"
                    />
                  </div>
                  {errors.amount && (
                    <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-700 dark:text-ink-200 mb-2">
                    Payment Mode
                  </label>
                  <select
                    {...register('payment_mode', { required: 'Payment mode is required' })}
                    className="w-full px-4 py-3 border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                  >
                    <option value="cash">Cash</option>
                    <option value="upi">UPI</option>
                    <option value="card">Card</option>
                    <option value="netbanking">Net Banking</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-700 dark:text-ink-200 mb-2">
                  Description
                </label>
                <input
                  type="text"
                  {...register('description', { required: 'Description is required' })}
                  className="w-full px-4 py-3 border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                  placeholder="Enter transaction description"
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-ink-700 dark:text-ink-200 mb-2">
                    Category
                  </label>
                  <select
                    {...register('category_id', { required: 'Category is required' })}
                    className="w-full px-4 py-3 border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                  >
                    <option value="">Select a category</option>
                    {filteredCategories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {errors.category_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.category_id.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 dark:text-ink-200 mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    {...register('date', { required: 'Date is required' })}
                    className="w-full px-4 py-3 border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                  />
                  {errors.date && (
                    <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
                  )}
                </div>
              </div>

              <div className="flex space-x-4 pt-6">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => navigate('/dashboard')}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={loading}
                  className="flex-1"
                >
                  Add Transaction
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}