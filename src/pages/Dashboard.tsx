import React, { useState } from 'react'
import { Plus, TrendingUp, TrendingDown, DollarSign } from 'lucide-react'
import { useTransactions, Transaction } from '../hooks/useTransactions'
import { Layout } from '../components/Layout'
import { Card, CardHeader, CardContent } from '../components/Card'
import { Button } from '../components/Button'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { TransactionChart } from '../components/TransactionChart'
import { TransactionList } from '../components/TransactionList'
import { TransactionModal } from '../components/TransactionModal'

export const Dashboard: React.FC = () => {
  const { 
    transactions, 
    categories, 
    loading, 
    addTransaction, 
    updateTransaction, 
    deleteTransaction 
  } = useTransactions()
  
  const [showModal, setShowModal] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>()

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    )
  }

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const netBalance = totalIncome - totalExpenses

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction)
    setShowModal(true)
  }

  const handleDeleteTransaction = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      await deleteTransaction(id)
    }
  }

  const handleModalSubmit = async (data: any) => {
    if (editingTransaction) {
      await updateTransaction(editingTransaction.id, data)
    } else {
      await addTransaction(data)
    }
    setShowModal(false)
    setEditingTransaction(undefined)
  }

  const handleModalClose = () => {
    setShowModal(false)
    setEditingTransaction(undefined)
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-ink-800 dark:text-white">Dashboard</h1>
              <p className="text-ink-500 dark:text-ink-200 mt-1">Overview of your financial activity</p>
            </div>
          <div className="flex space-x-3">
            <Button
              onClick={() => setShowModal(true)}
              className="flex items-center"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Transaction
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ink-500 dark:text-ink-200">Total Income</p>
                  <p className="text-3xl font-bold text-green-500">
                    ₹{totalIncome.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 bg-green-100/80 dark:bg-green-500/10 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ink-500 dark:text-ink-200">Total Expenses</p>
                  <p className="text-3xl font-bold text-red-500">
                    ₹{totalExpenses.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 bg-red-100/80 dark:bg-red-500/10 rounded-lg">
                  <TrendingDown className="h-6 w-6 text-red-500" />
                </div>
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
                <div className={`p-3 rounded-lg ${netBalance >= 0 ? 'bg-green-100/80 dark:bg-green-500/10' : 'bg-red-100/80 dark:bg-red-500/10'}`}>
                  <DollarSign className={`h-6 w-6 ${netBalance >= 0 ? 'text-green-500' : 'text-red-500'}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TransactionChart 
            transactions={transactions} 
            categories={categories} 
            type="monthly" 
          />
          <TransactionChart 
            transactions={transactions} 
            categories={categories} 
            type="category" 
          />
        </div>

        <TransactionChart 
          transactions={transactions} 
          categories={categories} 
          type="balance" 
        />

        {/* Transaction List */}
        <TransactionList
          transactions={transactions}
          categories={categories}
          onEdit={handleEditTransaction}
          onDelete={handleDeleteTransaction}
        />

        {/* Transaction Modal */}
        <TransactionModal
          isOpen={showModal}
          onClose={handleModalClose}
          onSubmit={handleModalSubmit}
          transaction={editingTransaction}
          categories={categories}
        />
      </div>
    </Layout>
  )
}