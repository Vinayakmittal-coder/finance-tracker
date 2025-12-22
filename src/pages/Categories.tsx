import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Tag, Plus, Trash2 } from 'lucide-react'
import { useTransactions, Category } from '../hooks/useTransactions'
import { Layout } from '../components/Layout'
import { Card, CardHeader, CardContent } from '../components/Card'
import { Button } from '../components/Button'
import { LoadingSpinner } from '../components/LoadingSpinner'

interface CategoryForm {
  name: string
  type: 'income' | 'expense'
  color: string
}

const predefinedColors = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', 
  '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6366F1'
]

export const Categories: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const { categories, addCategory, deleteCategory } = useTransactions()
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<CategoryForm>({
    defaultValues: {
      type: 'expense',
      color: predefinedColors[0]
    }
  })

  const selectedColor = watch('color')

  const onSubmit = async (data: CategoryForm) => {
    setLoading(true)
    try {
      await addCategory(data)
      reset({
        name: '',
        type: 'expense',
        color: predefinedColors[0]
      })
    } catch (error) {
      console.error('Error adding category:', error)
    } finally {
      setLoading(false)
    }
  }

  const incomeCategories = categories.filter(cat => cat.type === 'income')
  const expenseCategories = categories.filter(cat => cat.type === 'expense')

  const handleDelete = async (category: Category) => {
    if (category.is_default) return
    const ok = window.confirm('Delete this category? Transactions linked will be orphaned.')
    if (!ok) return
    try {
      await deleteCategory(category.id, category.is_default)
    } catch (error) {
      console.error('Error deleting category', error)
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-ink-800 dark:text-white">Categories</h1>
          <p className="text-ink-500 dark:text-ink-200 mt-1">Manage your transaction categories</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Category Form */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <h2 className="text-xl font-semibold flex items-center">
                <Plus className="mr-2 h-5 w-5" />
                Add Category
              </h2>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-ink-700 dark:text-ink-200 mb-2">
                    Category Name
                  </label>
                  <input
                    type="text"
                    {...register('name', { required: 'Category name is required' })}
                    className="w-full px-3 py-2 border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Enter category name"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 dark:text-ink-200 mb-2">
                    Type
                  </label>
                  <select
                    {...register('type', { required: 'Type is required' })}
                    className="w-full px-3 py-2 border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 dark:text-ink-200 mb-2">
                    Color
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {predefinedColors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setValue('color', color)}
                        className={`w-8 h-8 rounded-full transition-transform ${
                          selectedColor === color ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <input
                    type="color"
                    {...register('color')}
                    className="mt-2 w-full h-10 border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 rounded-lg"
                  />
                </div>

                <Button
                  type="submit"
                  loading={loading}
                  className="w-full"
                >
                  Add Category
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Categories Lists */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Income Categories */}
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold text-green-600">Income Categories</h3>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-96 overflow-y-auto">
                  {incomeCategories.length === 0 ? (
                    <div className="p-6 text-center text-gray-500">
                      No income categories yet
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-200">
                      {incomeCategories.map((category) => (
                        <div key={category.id} className="p-4 flex items-center space-x-3">
                          <div
                            className="w-4 h-4 rounded-full flex-shrink-0"
                            style={{ backgroundColor: category.color }}
                          />
                          <span className="text-sm font-medium text-gray-900 flex-1">
                            {category.name}
                          </span>
                          {category.is_default && (
                            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                              Default
                            </span>
                          )}
                          {!category.is_default && (
                            <button
                              onClick={() => handleDelete(category)}
                              className="p-1 text-gray-400 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Expense Categories */}
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold text-red-600">Expense Categories</h3>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-96 overflow-y-auto">
                  {expenseCategories.length === 0 ? (
                    <div className="p-6 text-center text-gray-500">
                      No expense categories yet
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-200">
                      {expenseCategories.map((category) => (
                        <div key={category.id} className="p-4 flex items-center space-x-3">
                          <div
                            className="w-4 h-4 rounded-full flex-shrink-0"
                            style={{ backgroundColor: category.color }}
                          />
                          <span className="text-sm font-medium text-gray-900 flex-1">
                            {category.name}
                          </span>
                          {category.is_default && (
                            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                              Default
                            </span>
                          )}
                          {!category.is_default && (
                            <button
                              onClick={() => handleDelete(category)}
                              className="p-1 text-gray-400 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  )
}