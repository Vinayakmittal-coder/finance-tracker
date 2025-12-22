import React from 'react'
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'
import { format, subDays, eachDayOfInterval, startOfMonth, endOfMonth } from 'date-fns'
import { Transaction, Category } from '../hooks/useTransactions'
import { Card, CardHeader, CardContent } from './Card'

interface TransactionChartProps {
  transactions: Transaction[]
  categories: Category[]
  type: 'monthly' | 'category' | 'balance'
}

export const TransactionChart: React.FC<TransactionChartProps> = ({ transactions, categories, type }) => {
  const generateChartData = () => {
    switch (type) {
      case 'monthly': {
        const last6Months = Array.from({ length: 6 }, (_, i) => {
          const date = new Date()
          date.setMonth(date.getMonth() - i)
          return {
            month: format(date, 'MMM yyyy'),
            income: 0,
            expenses: 0
          }
        }).reverse()

        transactions.forEach(transaction => {
          const transactionMonth = format(new Date(transaction.date), 'MMM yyyy')
          const monthData = last6Months.find(m => m.month === transactionMonth)
          if (monthData) {
            if (transaction.type === 'income') {
              monthData.income += transaction.amount
            } else {
              monthData.expenses += transaction.amount
            }
          }
        })

        return last6Months
      }

      case 'category': {
        const categoryTotals: { [key: string]: number } = {}
        
        transactions.forEach(transaction => {
          if (transaction.category) {
            const categoryName = transaction.category.name
            categoryTotals[categoryName] = (categoryTotals[categoryName] || 0) + transaction.amount
          }
        })

        return Object.entries(categoryTotals).map(([name, value], index) => {
          const category = categories.find(c => c.name === name)
          return {
            name,
            value,
            fill: category?.color || `hsl(${index * 45}, 70%, 60%)`
          }
        }).sort((a, b) => b.value - a.value)
      }

      case 'balance': {
        const last30Days = eachDayOfInterval({
          start: subDays(new Date(), 29),
          end: new Date()
        })

        let runningBalance = 0
        return last30Days.map(date => {
          const dayTransactions = transactions.filter(t => 
            format(new Date(t.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
          )
          
          dayTransactions.forEach(transaction => {
            if (transaction.type === 'income') {
              runningBalance += transaction.amount
            } else {
              runningBalance -= transaction.amount
            }
          })

          return {
            date: format(date, 'MMM dd'),
            balance: runningBalance
          }
        })
      }

      default:
        return []
    }
  }

  const data = generateChartData()

  const renderChart = () => {
    switch (type) {
      case 'monthly':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
              <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
              <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
              <Legend />
              <Bar dataKey="income" fill="#10B981" name="Income" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expenses" fill="#F43F5E" name="Expenses" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )

      case 'category':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={90}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        )

      case 'balance':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
              <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
              <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
              <Line 
                type="monotone" 
                dataKey="balance" 
                stroke="#2563EB" 
                strokeWidth={2.5}
                dot={{ fill: '#2563EB', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )

      default:
        return null
    }
  }

  const getTitle = () => {
    switch (type) {
      case 'monthly':
        return 'Monthly Income vs Expenses'
      case 'category':
        return 'Spending by Category'
      case 'balance':
        return 'Balance Trend (Last 30 Days)'
      default:
        return 'Chart'
    }
  }

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-ink-800 dark:text-white">{getTitle()}</h3>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? renderChart() : (
          <div className="flex items-center justify-center h-64 text-ink-500 dark:text-ink-200">
            No data available for this chart
          </div>
        )}
      </CardContent>
    </Card>
  )
}