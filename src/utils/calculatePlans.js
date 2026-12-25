// Repayment simulation. Interest is charged once a month on the balance: rate / 12.

export const MAX_MONTHS = 600

export const STRATEGIES = {
  avalanche: 'ดอกเบี้ยสูงสุดก่อน (Avalanche)',
  snowball: 'ก้อนเล็กสุดก่อน (Snowball)',
  manual: 'ตามลำดับที่เรียงเอง',
}

const CENT = 0.005

function byStrategy(debts, strategy) {
  const order = [...debts]
  if (strategy === 'avalanche') order.sort((a, b) => b.interestRate - a.interestRate || a.amount - b.amount)
  if (strategy === 'snowball') order.sort((a, b) => a.amount - b.amount || b.interestRate - a.interestRate)
  return order
}

// 'minimum': every debt gets its own minimum, money freed by a paid debt is not used.
// 'accelerated': the whole budget is used every month, the rest goes to the first debt of the strategy.
export function simulate(debts, { planType = 'minimum', monthlyBudget = 0, strategy = 'avalanche' } = {}) {
  const open = byStrategy(debts, strategy).map((d) => ({ ...d, balance: d.amount }))
  const totalMin = debts.reduce((sum, d) => sum + d.minPayment, 0)
  const budget = Math.max(monthlyBudget, totalMin)
  const schedule = []
  let totalInterest = 0

  while (open.some((d) => d.balance > CENT) && schedule.length < MAX_MONTHS) {
    let interest = 0
    let paid = 0
    const pay = (d, limit) => {
      const amount = Math.min(limit, d.balance)
      d.balance -= amount
      paid += amount
    }

    for (const d of open) {
      if (d.balance <= CENT) continue
      const charge = d.balance * (d.interestRate / 1200)
      d.balance += charge
      interest += charge
    }
    for (const d of open) pay(d, d.minPayment)
    if (planType === 'accelerated') for (const d of open) pay(d, Math.max(budget - paid, 0))

    const remaining = open.reduce((sum, d) => sum + d.balance, 0)
    totalInterest += interest
    schedule.push({ totalPayment: paid, interest, principal: paid - interest, remaining })
  }

  const neverPaid = open.filter((d) => d.balance > CENT).map((d) => d.name)
  const paidOff = neverPaid.length === 0
  // A debt that only grows is shown for five years, that is enough to see it.
  return { schedule: paidOff ? schedule : schedule.slice(0, 60), totalInterest, months: schedule.length, paidOff, neverPaid }
}

export function calculatePlanSummary(debts, options) {
  const plan = simulate(debts, options)
  const minimum = simulate(debts, { planType: 'minimum' })
  const totalDebt = debts.reduce((sum, d) => sum + d.amount, 0)
  const comparable = plan.paidOff && minimum.paidOff
  const largestBy = (key) => debts.reduce((max, d) => (!max || d[key] > max[key] ? d : max), null)

  return {
    ...plan,
    debtCount: debts.length,
    totalDebt,
    totalMinPayment: debts.reduce((sum, d) => sum + d.minPayment, 0),
    minimumPaidOff: minimum.paidOff,
    savedInterest: comparable ? minimum.totalInterest - plan.totalInterest : null,
    fasterMonths: comparable ? minimum.months - plan.months : null,
    highestInterestDebt: largestBy('interestRate'),
    largestDebt: largestBy('amount'),
    // Weighted by balance: 1,000 baht at 25% matter less than 1,000,000 at 5%.
    averageInterest: totalDebt ? debts.reduce((sum, d) => sum + d.interestRate * d.amount, 0) / totalDebt : 0,
  }
}

export function getChartData(debts, options) {
  const { schedule } = simulate(debts, options)
  const byType = {}
  for (const d of debts) byType[d.type] = (byType[d.type] || 0) + d.amount

  const months = schedule.map((_, i) => `เดือน ${i + 1}`)
  const axes = {
    tooltip: { trigger: 'axis', valueFormatter: (v) => `${Number(v).toLocaleString()} บาท` },
    grid: { left: 8, right: 16, top: 40, bottom: 8, containLabel: true },
    xAxis: { type: 'category', data: months },
    yAxis: { type: 'value' },
  }
  const line = (name, key, extra) => ({ name, type: 'line', showSymbol: false, data: schedule.map((s) => Math.round(s[key])), ...extra })

  return {
    pieData: {
      tooltip: { trigger: 'item' },
      series: [{ type: 'pie', radius: '60%', data: Object.entries(byType).map(([name, value]) => ({ name, value })) }],
    },
    lineData: { ...axes, series: [line('ยอดหนี้รวม', 'remaining')] },
    stackedData: {
      ...axes,
      legend: { top: 0 },
      series: [
        line('ดอกเบี้ย', 'interest', { stack: 'total', areaStyle: {} }),
        line('เงินต้น', 'principal', { stack: 'total', areaStyle: {} }),
      ],
    },
  }
}
