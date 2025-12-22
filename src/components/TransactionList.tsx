import React, { useState } from 'react'
import { format } from 'date-fns'
import { Edit2, Trash2, Filter } from 'lucide-react'
import { Transaction, Category } from '../hooks/useTransactions'
import { Card, CardHeader, CardContent } from './Card'
import { Button } from './Button'

interface TransactionListProps {
  transactions: Transaction[]
  categories: Category[]
  onEdit: (transaction: Transaction) => void
  onDelete: (id: string) => void
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  categories,
  onEdit,
  onDelete
}) => {
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: '',
    end: ''
  })

  const filteredTransactions = transactions.filter(transaction => {
    if (filter !== 'all' && transaction.type !== filter) return false
    if (categoryFilter !== 'all' && transaction.category_id !== categoryFilter) return false
    if (dateRange.start && new Date(transaction.date) < new Date(dateRange.start)) return false
    if (dateRange.end && new Date(transaction.date) > new Date(dateRange.end)) return false
    return true
  })

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpenses = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-ink-800 dark:text-white">Recent Transactions</h3>
          <div className="flex items-center space-x-4">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="text-sm border border-white/60 dark:border-white/10 rounded-md px-3 py-1 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-sm border border-white/60 dark:border-white/10 rounded-md px-3 py-1 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex items-center space-x-4 mt-4">
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
            className="text-sm border border-white/60 dark:border-white/10 rounded-md px-3 py-1 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
            placeholder="Start date"
          />
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
            className="text-sm border border-white/60 dark:border-white/10 rounded-md px-3 py-1 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
            placeholder="End date"
          />
        </div>
        <div className="flex items-center space-x-6 mt-4 text-sm">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
            <span>Total Income: <strong>₹{totalIncome.toFixed(2)}</strong></span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
            <span>Total Expenses: <strong>₹{totalExpenses.toFixed(2)}</strong></span>
          </div>
          <div className="flex items-center">
            <span>Net: <strong className={totalIncome - totalExpenses >= 0 ? 'text-green-600' : 'text-red-600'}>
              ₹{(totalIncome - totalExpenses).toFixed(2)}
            </strong></span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
            <div className="max-h-96 overflow-y-auto">
          {filteredTransactions.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              No transactions found matching your filters
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredTransactions.map((transaction) => (
                <div key={transaction.id} className="p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: transaction.category?.color || '#6B7280' }}
                        />
                        <div>
                          <p className="text-sm font-medium text-ink-800 dark:text-white">
                            {transaction.description}
                          </p>
                          <p className="text-xs text-ink-500 dark:text-ink-200">
                            {transaction.category?.name} • {format(new Date(transaction.date), 'MMM dd, yyyy')}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span
                        className={`text-sm font-semibold ${
                          transaction.type === 'income' ? 'text-green-500' : 'text-red-500'
                        }`}
                      >
                        {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount.toFixed(2)}
                      </span>
                      <span className="text-xs px-2 py-1 rounded-full bg-surface-200 dark:bg-white/5 text-ink-600 dark:text-ink-100 capitalize">
                        {transaction.payment_mode}
                      </span>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => onEdit(transaction)}
                          className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onDelete(transaction.id)}
                          className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}