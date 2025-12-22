import React, { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Menu, X, Home, Plus, Tag, LogOut, DollarSign, Moon, Sun, BarChart3, PiggyBank, CalendarClock, HandCoins, Calculator } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

interface LayoutProps {
  children: React.ReactNode
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { signOut, user } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem('hisabrakho-theme') as 'light' | 'dark' | null
    if (stored) return stored
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  const location = useLocation()

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Reports', href: '/reports', icon: BarChart3 },
    { name: 'Add Transaction', href: '/add-transaction', icon: Plus },
    { name: 'Recurring', href: '/recurring', icon: CalendarClock },
    { name: 'Udhaari', href: '/udhaari', icon: HandCoins },
    { name: 'Calculate', href: '/calculate', icon: Calculator },
    { name: 'Savings Goals', href: '/savings-goals', icon: PiggyBank },
    { name: 'Categories', href: '/categories', icon: Tag },
  ]

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('hisabrakho-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <div className="page-shell text-ink-700 dark:text-ink-200">
      {/* Mobile sidebar overlay */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div
          className="fixed inset-0 bg-slate-900/70 backdrop-blur-md"
          onClick={() => setSidebarOpen(false)}
        />
        <div className="relative flex h-full w-full flex-col overflow-y-auto bg-surface-50/90 dark:bg-surface-100/60 backdrop-blur-xl glass-panel">
          <div className="flex h-16 items-center justify-between px-4">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-primary-600" />
              <span className="ml-2 text-xl font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                HisabRakho
              </span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="p-2 text-ink-500 hover:text-primary-600">
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4">
            {navigation.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.href
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`group flex items-center px-3 py-3 text-base font-medium rounded-xl transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-primary-50 to-accent-50 text-primary-700 dark:from-white/10 dark:to-white/5 dark:text-white'
                      : 'text-ink-600 hover:bg-surface-200 hover:text-primary-700 dark:text-ink-200 dark:hover:bg-white/5 dark:hover:text-white'
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
          <div className="border-t border-white/60 dark:border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between text-sm text-ink-500 dark:text-ink-200">
              <span>{user?.email}</span>
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 rounded-lg px-3 py-2 bg-surface-200 dark:bg-white/5 text-ink-600 dark:text-ink-100"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                {theme === 'light' ? 'Dark' : 'Light'} mode
              </button>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center text-sm text-red-600 hover:text-red-700 dark:text-red-400"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="flex flex-col flex-grow glass-panel">
          <div className="flex items-center h-16 px-4 border-b border-white/60 dark:border-white/10">
            <DollarSign className="h-8 w-8 text-primary-600" />
            <span className="ml-2 text-xl font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
              HisabRakho
            </span>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4">
            {navigation.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.href
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-primary-50 to-accent-50 text-primary-700 dark:from-white/10 dark:to-white/5 dark:text-white'
                      : 'text-ink-600 hover:bg-surface-200 hover:text-primary-700 dark:text-ink-200 dark:hover:bg-white/5 dark:hover:text-white'
                  }`}
                >
                  <Icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
          <div className="border-t border-white/60 dark:border-white/10 p-4 space-y-3">
            <div className="text-sm text-ink-500 dark:text-ink-200">{user?.email}</div>
            <div className="flex items-center justify-between">
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 rounded-lg px-3 py-2 bg-surface-200 dark:bg-white/5 text-ink-600 dark:text-ink-100"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                {theme === 'light' ? 'Dark' : 'Light'} mode
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center text-sm text-red-600 hover:text-red-700 dark:text-red-400"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Top bar */}
        <div className="flex h-16 items-center justify-between bg-surface-50/80 dark:bg-surface-100/60 backdrop-blur-xl border-b border-white/60 dark:border-white/10 px-4 lg:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-ink-600 dark:text-ink-100"
          >
            <Menu className="h-6 w-6" />
            <span className="sr-only">Open menu</span>
          </button>
          <div className="lg:hidden flex items-center">
            <DollarSign className="h-6 w-6 text-primary-600" />
            <span className="ml-2 font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
              HisabRakho
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg px-3 py-2 bg-surface-200 dark:bg-white/5 text-ink-600 dark:text-ink-100"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              <span className="text-sm font-medium">{theme === 'light' ? 'Dark' : 'Light'} mode</span>
            </button>
          </div>
        </div>

        {/* Page content */}
        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}