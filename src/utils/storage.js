const KEY = 'debt-planner'

const amount = (v) => (Number.isFinite(v) && v >= 0 ? v : null)

// Damaged or foreign entries are dropped instead of breaking the page.
export function cleanData(raw) {
  const debts = (Array.isArray(raw?.debts) ? raw.debts : []).filter(
    (d) => d && typeof d.name === 'string' && ['amount', 'interestRate', 'minPayment'].every((k) => amount(d[k]) !== null)
  )
  return {
    debts,
    monthlyBudget: amount(raw?.monthlyBudget) ?? 0,
    strategy: ['avalanche', 'snowball', 'manual'].includes(raw?.strategy) ? raw.strategy : 'avalanche',
  }
}

export function loadData() {
  try {
    // Older versions kept the account, password included, under this name.
    localStorage.removeItem('user')
    return cleanData(JSON.parse(localStorage.getItem(KEY)))
  } catch {
    return cleanData(null)
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    // Storage is blocked or full: the page still works until it is closed.
  }
}
