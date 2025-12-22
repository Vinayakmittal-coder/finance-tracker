import React, { useState } from 'react'
import { Layout } from '../components/Layout'
import { Card, CardContent, CardHeader } from '../components/Card'
import { Button } from '../components/Button'

const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)

export const Calculate: React.FC = () => {
  const [emiPrincipal, setEmiPrincipal] = useState(500000)
  const [emiRate, setEmiRate] = useState(8)
  const [emiTenure, setEmiTenure] = useState(60)

  const [sipAmount, setSipAmount] = useState(10000)
  const [sipRate, setSipRate] = useState(12)
  const [sipYears, setSipYears] = useState(10)

  const monthlyRate = emiRate / 1200
  const emi = (emiPrincipal * monthlyRate * Math.pow(1 + monthlyRate, emiTenure)) / (Math.pow(1 + monthlyRate, emiTenure) - 1)
  const totalEmi = emi * emiTenure
  const emiInterest = totalEmi - emiPrincipal

  const sipMonthlyRate = sipRate / 1200
  const months = sipYears * 12
  const sipValue = sipAmount * ((Math.pow(1 + sipMonthlyRate, months) - 1) / sipMonthlyRate) * (1 + sipMonthlyRate)
  const sipInvested = sipAmount * months
  const sipGain = sipValue - sipInvested

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-ink-800 dark:text-white">Calculate</h1>
          <p className="text-ink-500 dark:text-ink-200 mt-1">Quick EMI and SIP estimations.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-ink-800 dark:text-white">EMI Calculator</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="space-y-2 text-sm text-ink-500 dark:text-ink-200">
                  Principal (₹)
                  <input
                    type="number"
                    className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                    value={emiPrincipal}
                    onChange={(e) => setEmiPrincipal(Number(e.target.value))}
                  />
                </label>
                <label className="space-y-2 text-sm text-ink-500 dark:text-ink-200">
                  Rate (% p.a.)
                  <input
                    type="number"
                    className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                    value={emiRate}
                    step={0.1}
                    onChange={(e) => setEmiRate(Number(e.target.value))}
                  />
                </label>
                <label className="space-y-2 text-sm text-ink-500 dark:text-ink-200">
                  Tenure (months)
                  <input
                    type="number"
                    className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                    value={emiTenure}
                    onChange={(e) => setEmiTenure(Number(e.target.value))}
                  />
                </label>
              </div>
              <div className="rounded-xl bg-white/60 dark:bg-white/5 border border-white/70 dark:border-white/10 p-4 space-y-2 text-sm text-ink-800 dark:text-ink-100">
                <div className="flex justify-between">
                  <span>Monthly EMI</span>
                  <span className="font-semibold">{formatCurrency(emi || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Interest</span>
                  <span className="font-semibold">{formatCurrency(emiInterest || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Payment</span>
                  <span className="font-semibold">{formatCurrency(totalEmi || 0)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-ink-800 dark:text-white">SIP Calculator</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="space-y-2 text-sm text-ink-500 dark:text-ink-200">
                  Monthly Investment (₹)
                  <input
                    type="number"
                    className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                    value={sipAmount}
                    onChange={(e) => setSipAmount(Number(e.target.value))}
                  />
                </label>
                <label className="space-y-2 text-sm text-ink-500 dark:text-ink-200">
                  Expected Return (% p.a.)
                  <input
                    type="number"
                    className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                    value={sipRate}
                    step={0.1}
                    onChange={(e) => setSipRate(Number(e.target.value))}
                  />
                </label>
                <label className="space-y-2 text-sm text-ink-500 dark:text-ink-200">
                  Duration (years)
                  <input
                    type="number"
                    className="w-full px-3 py-2 rounded-lg border border-white/60 dark:border-white/10 bg-white dark:bg-surface-100 text-ink-800 dark:text-ink-100"
                    value={sipYears}
                    onChange={(e) => setSipYears(Number(e.target.value))}
                  />
                </label>
              </div>
              <div className="rounded-xl bg-white/60 dark:bg-white/5 border border-white/70 dark:border-white/10 p-4 space-y-2 text-sm text-ink-800 dark:text-ink-100">
                <div className="flex justify-between">
                  <span>Invested</span>
                  <span className="font-semibold">{formatCurrency(sipInvested || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Value</span>
                  <span className="font-semibold">{formatCurrency(sipValue || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Gain</span>
                  <span className="font-semibold">{formatCurrency(sipGain || 0)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}
