import React, { useMemo, useState } from 'react'
import {
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  format
} from 'date-fns'
import jsPDF from 'jspdf'
import { Layout } from '../components/Layout'
import { Card, CardContent, CardHeader } from '../components/Card'
import { Button } from '../components/Button'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { TransactionChart } from '../components/TransactionChart'
import { useTransactions } from '../hooks/useTransactions'

const getFiscalYearRange = () => {
  const now = new Date()
  const fyStart = new Date(now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1, 3, 1)
  const fyEnd = new Date(fyStart.getFullYear() + 1, 2, 31, 23, 59, 59, 999)
  return { start: fyStart, end: fyEnd }
}

type Period = 'month' | 'year' | 'fy' | 'custom'
type TypeFilter = 'all' | 'income' | 'expense'

export const Reports: React.FC = () => {
  const { transactions, categories, loading } = useTransactions()
  const [period, setPeriod] = useState<Period>('month')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [customRange, setCustomRange] = useState<{ start: string; end: string }>({ start: '', end: '' })

  const dateRange = useMemo(() => {
    const now = new Date()
    if (period === 'month') return { start: startOfMonth(now), end: endOfMonth(now) }
    if (period === 'year') return { start: startOfYear(now), end: endOfYear(now) }
    if (period === 'fy') return getFiscalYearRange()
    return {
      start: customRange.start ? new Date(customRange.start) : null,
      end: customRange.end ? new Date(customRange.end) : null
    }
  }, [period, customRange])

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const d = new Date(t.date)
      if (dateRange.start && d < dateRange.start) return false
      if (dateRange.end && d > dateRange.end) return false
      if (typeFilter !== 'all' && t.type !== typeFilter) return false
      if (categoryFilter !== 'all' && t.category_id !== categoryFilter) return false
      return true
    })
  }, [transactions, dateRange, typeFilter, categoryFilter])

  const totalIncome = filteredTransactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpenses = filteredTransactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const netBalance = totalIncome - totalExpenses

  const exportToCSV = () => {
    const csvContent = [
      ['Date', 'Description', 'Category', 'Type', 'Payment Mode', 'Amount'],
      ...filteredTransactions.map((t) => [
        t.date.split('T')[0],
        t.description,
        t.category?.name || '',
        t.type,
        t.payment_mode,
        t.amount.toFixed(2)
      ])
    ]
      .map((row) => row.join(','))
      .join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hisabrakho-report-${period}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const exportToPDF = () => {
    const doc = new jsPDF()
    const title = `HisabRakho Report (${period.toUpperCase()})`

    doc.setFontSize(20)
    doc.text(title, 20, 20)

    doc.setFontSize(12)
    doc.text(`Total Income: ₹${totalIncome.toFixed(2)}`, 20, 40)
    doc.text(`Total Expenses: ₹${totalExpenses.toFixed(2)}`, 20, 48)
    doc.text(`Net Balance: ₹${netBalance.toFixed(2)}`, 20, 56)

    doc.text('Transactions:', 20, 72)

    let y = 82
    filteredTransactions.slice(0, 25).forEach((t, index) => {
      const line = `${t.date.split('T')[0]} • ${t.description} • ${t.payment_mode.toUpperCase()} • ${t.type === 'income' ? '+' : '-'}₹${t.amount.toFixed(2)}`
      doc.text(line, 20, y + index * 8)
    })

    doc.save('hisabrakho-report.pdf')
  }

  const periodLabel = {
    month: 'This Month',
    year: 'This Year',
    fy: 'This Fiscal Year',
    custom: 'Custom Range'
  }[period]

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
            <h1 className="text-3xl font-bold text-ink-800 dark:text-white">Reports</h1>
            <p className="text-ink-500 dark:text-ink-200 mt-1">Insights, filters, and exports. Period: {periodLabel}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={exportToCSV} className="flex items-center">
              Export CSV
            </Button>
            <Button variant="secondary" onClick={exportToPDF} className="flex items-center">
              Export PDF
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-ink-800 dark:text-white">Filters</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Period</label>
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value as Period)}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                >
                  <option value="month">This Month</option>
                  <option value="year">This Year</option>
                  <option value="fy">Fiscal Year</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              {period === 'custom' && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm text-ink-500 dark:text-ink-200">Start Date</label>
                    <input
                      type="date"
                      value={customRange.start}
                      onChange={(e) => setCustomRange((prev) => ({ ...prev, start: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-ink-500 dark:text-ink-200">End Date</label>
                    <input
                      type="date"
                      value={customRange.end}
                      onChange={(e) => setCustomRange((prev) => ({ ...prev, end: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                    />
                  </div>
                </>
              )}

              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Type</label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                >
                  <option value="all">All</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-ink-500 dark:text-ink-200">Category</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                >
                  <option value="all">All</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ink-500 dark:text-ink-200">Income</p>
                  <p className="text-3xl font-bold text-green-500">₹{totalIncome.toFixed(2)}</p>
                </div>
                <div className="p-3 bg-green-100/80 dark:bg-green-500/10 rounded-lg text-green-500">↑</div>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ink-500 dark:text-ink-200">Expenses</p>
                  <p className="text-3xl font-bold text-red-500">₹{totalExpenses.toFixed(2)}</p>
                </div>
                <div className="p-3 bg-red-100/80 dark:bg-red-500/10 rounded-lg text-red-500">↓</div>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ink-500 dark:text-ink-200">Net Balance</p>
                  <p className={`text-3xl font-bold ${netBalance >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    ₹{netBalance.toFixed(2)}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${netBalance >= 0 ? 'bg-green-100/80 dark:bg-green-500/10 text-green-500' : 'bg-red-100/80 dark:bg-red-500/10 text-red-500'}`}>
                  {netBalance >= 0 ? '↗' : '↘'}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TransactionChart transactions={filteredTransactions} categories={categories} type="monthly" />
          <TransactionChart transactions={filteredTransactions} categories={categories} type="category" />
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-ink-800 dark:text-white">Filtered Transactions</h3>
              <span className="text-sm text-ink-500 dark:text-ink-200">{filteredTransactions.length} results</span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {filteredTransactions.length === 0 ? (
              <div className="p-6 text-center text-ink-500 dark:text-ink-200">No data for this period.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-ink-500 dark:text-ink-200 border-b border-white/60 dark:border-white/10">
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Payment</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.slice(0, 50).map((t) => (
                      <tr key={t.id} className="border-b border-white/40 dark:border-white/10 hover:bg-surface-200/60 dark:hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-ink-700 dark:text-ink-100">{format(new Date(t.date), 'MMM dd, yyyy')}</td>
                        <td className="px-4 py-3 text-ink-800 dark:text-white">{t.description}</td>
                        <td className="px-4 py-3 text-ink-600 dark:text-ink-200">{t.category?.name || '—'}</td>
                        <td className="px-4 py-3 capitalize text-ink-600 dark:text-ink-200">{t.type}</td>
                        <td className="px-4 py-3 uppercase text-ink-600 dark:text-ink-200">{t.payment_mode}</td>
                        <td className={`px-4 py-3 text-right font-semibold ${t.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                          {t.type === 'income' ? '+' : '-'}₹{t.amount.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
