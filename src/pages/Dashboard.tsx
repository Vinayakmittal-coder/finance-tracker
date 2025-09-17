import React, { useState } from 'react'
import { Plus, Download, TrendingUp, TrendingDown, DollarSign } from 'lucide-react'
import { useTransactions, Transaction } from '../hooks/useTransactions'
import { Layout } from '../components/Layout'
import { Card, CardHeader, CardContent } from '../components/Card'
import { Button } from '../components/Button'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { TransactionChart } from '../components/TransactionChart'
import { TransactionList } from '../components/TransactionList'
import { TransactionModal } from '../components/TransactionModal'
import jsPDF from 'jspdf'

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

  const exportToPDF = () => {
    const doc = new jsPDF()
    
    doc.setFontSize(20)
    doc.text('Financial Report', 20, 20)
    
    doc.setFontSize(14)
    doc.text(`Total Income: $${totalIncome.toFixed(2)}`, 20, 40)
    doc.text(`Total Expenses: $${totalExpenses.toFixed(2)}`, 20, 50)
    doc.text(`Net Balance: $${netBalance.toFixed(2)}`, 20, 60)
    
    doc.text('Recent Transactions:', 20, 80)
    
    let yPosition = 90
    transactions.slice(0, 20).forEach((transaction, index) => {
      const text = `${transaction.date.split('T')[0]} - ${transaction.description} - ${transaction.type === 'income' ? '+' : '-'}$${transaction.amount.toFixed(2)}`
      doc.text(text, 20, yPosition + (index * 10))
    })
    
    doc.save('financial-report.pdf')
  }

  const exportToCSV = () => {
    const csvContent = [
      ['Date', 'Description', 'Category', 'Type', 'Amount'],
      ...transactions.map(t => [
        t.date.split('T')[0],
        t.description,
        t.category?.name || '',
        t.type,
        t.amount.toFixed(2)
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'transactions.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Overview of your financial activity</p>
          </div>
          <div className="flex space-x-3">
            <Button
              variant="secondary"
              onClick={exportToCSV}
              className="flex items-center"
            >
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
            <Button
              variant="secondary"
              onClick={exportToPDF}
              className="flex items-center"
            >
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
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
                  <p className="text-sm font-medium text-gray-600">Total Income</p>
                  <p className="text-3xl font-bold text-green-600">
                    ${totalIncome.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Expenses</p>
                  <p className="text-3xl font-bold text-red-600">
                    ${totalExpenses.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 bg-red-100 rounded-lg">
                  <TrendingDown className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Net Balance</p>
                  <p className={`text-3xl font-bold ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${netBalance.toFixed(2)}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${netBalance >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                  <DollarSign className={`h-6 w-6 ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`} />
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