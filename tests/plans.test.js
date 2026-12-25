import { describe, expect, it } from 'vitest'
import { calculatePlanSummary, getChartData, simulate } from '../src/utils/calculatePlans'
import { cleanData } from '../src/utils/storage'
import { formatNumberInput, parseNumber } from '../src/utils/numberInput'

const debt = (name, amount, interestRate, minPayment) => ({ id: name, name, amount, interestRate, minPayment, type: 'x' })
const card = debt('card', 10000, 24, 500)
const car = debt('car', 50000, 5, 2000)
const friend = debt('friend', 3000, 0, 300)
const all = [car, card, friend]
const fast = (strategy, monthlyBudget = 5000) => ({ planType: 'accelerated', monthlyBudget, strategy })

describe('simulation', () => {
  it('charges a twelfth of the yearly rate', () => {
    const [first, second] = simulate([card]).schedule
    expect(first).toEqual({ totalPayment: 500, interest: 200, principal: 300, remaining: 9700 })
    expect(second.interest).toBeCloseTo(194)
  })

  it('pays exactly the debt plus the interest, no more', () => {
    for (const options of [{ planType: 'minimum' }, fast('avalanche'), fast('snowball'), fast('manual')]) {
      const { schedule, totalInterest, paidOff } = simulate(all, options)
      const paid = schedule.reduce((sum, m) => sum + m.totalPayment, 0)
      expect(paidOff).toBe(true)
      expect(paid).toBeCloseTo(63000 + totalInterest, 0)
      expect(schedule.at(-1).remaining).toBeLessThan(0.02)
    }
  })

  it('uses the whole budget every month but the last', () => {
    const { schedule } = simulate(all, fast('avalanche'))
    schedule.slice(0, -1).forEach((m) => expect(m.totalPayment).toBeCloseTo(5000))
  })

  it('does not move freed money to other debts in the minimum plan', () => {
    const { schedule } = simulate(all)
    expect(schedule[0].totalPayment).toBe(2800)
    expect(schedule[10].totalPayment).toBe(2500) // friend is paid after ten months
  })
})

describe('strategies', () => {
  it('avalanche costs the least interest', () => {
    const cost = (s) => simulate(all, fast(s)).totalInterest
    expect(cost('avalanche')).toBeLessThan(cost('snowball'))
    expect(cost('avalanche')).toBeLessThan(cost('manual')) // car first
  })

  it('manual follows the order of the list', () => {
    expect(simulate([card, friend, car], fast('manual')).totalInterest).toBeCloseTo(simulate(all, fast('avalanche')).totalInterest, -2)
    expect(simulate([friend, card, car], fast('manual'))).toEqual(simulate(all, fast('snowball')))
  })
})

describe('debts that never end', () => {
  const trap = debt('trap', 100000, 24, 1500) // 2,000 interest a month

  it('are named, also when others get paid', () => {
    const plan = simulate([trap, friend])
    expect(plan.paidOff).toBe(false)
    expect(plan.neverPaid).toEqual(['trap'])
    expect(plan.schedule[1].remaining).toBeGreaterThan(plan.schedule[0].remaining - 300)
  })

  it('make no promise about saved interest', () => {
    const summary = calculatePlanSummary([trap], fast('avalanche', 5000))
    expect(summary).toMatchObject({ paidOff: true, minimumPaidOff: false, savedInterest: null, fasterMonths: null })
  })
})

describe('summary', () => {
  it('weights the average rate by the balance', () => {
    expect(calculatePlanSummary([debt('a', 9000, 10, 500), debt('b', 1000, 20, 500)], {}).averageInterest).toBeCloseTo(11)
  })
  it('works without debts', () => {
    expect(calculatePlanSummary([], {})).toMatchObject({ debtCount: 0, months: 0, averageInterest: 0 })
    expect(getChartData([], {}).pieData.series[0].data).toEqual([])
  })
})

it('drops damaged saved entries', () => {
  expect(cleanData(null)).toEqual({ debts: [], monthlyBudget: 0, strategy: 'avalanche' })
  expect(cleanData({ debts: [card, { name: 'x' }, null], monthlyBudget: '5', strategy: '?' })).toEqual({ debts: [card], monthlyBudget: 0, strategy: 'avalanche' })
})

it('formats numbers while typing', () => {
  expect(formatNumberInput('1234567.5')).toBe('1,234,567.5')
  expect(formatNumberInput('1.2.3')).toBe('1.23')
  expect(parseNumber('1,234.50')).toBe(1234.5)
})
