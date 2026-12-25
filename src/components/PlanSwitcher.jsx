import { useState } from 'react'
import Toast from './Toast'
import { STRATEGIES } from '../utils/calculatePlans'
import { formatNumberInput, parseNumber } from '../utils/numberInput'

export default function PlanSwitcher({
  planType,
  setPlanType,
  monthlyBudget,
  setMonthlyBudget,
  strategy,
  setStrategy,
  minMonthlyBudget = 0,
}) {
  const [inputBudget, setInputBudget] = useState(formatNumberInput(monthlyBudget))
  const [toast, setToast] = useState(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    const budget = parseNumber(inputBudget)
    if (budget < minMonthlyBudget) {
      setToast({ type: 'error', message: `ต้องไม่น้อยกว่ายอดขั้นต่ำรวม ${minMonthlyBudget.toLocaleString()} บาท` })
      return
    }
    setMonthlyBudget(budget)
    setToast({ type: 'success', message: '💾 บันทึกยอดจ่ายต่อเดือนแล้ว' })
  }

  const tab = (type, color, label) => (
    <button
      type="button"
      aria-pressed={planType === type}
      onClick={() => setPlanType(type)}
      className={`px-4 py-2 rounded-md border ${
        planType === type ? `${color} text-white` : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="bg-white shadow-md rounded-xl p-4 flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {tab('minimum', 'bg-blue-600', '💳 แผนชำระขั้นต่ำ')}
        {tab('accelerated', 'bg-green-600', '⚡ แผนเร่งรัด')}
      </div>

      {planType === 'accelerated' && (
        <form className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-3" onSubmit={handleSubmit}>
          <label className="text-sm font-medium flex flex-col gap-1">
            💸 ยอดที่จ่ายได้ต่อเดือน (บาท)
            <input
              type="text"
              inputMode="decimal"
              value={inputBudget}
              onChange={(e) => setInputBudget(formatNumberInput(e.target.value))}
              className="h-10 rounded-md border border-gray-300 focus:ring-2 focus:ring-green-500 focus:outline-none px-3 text-base"
            />
          </label>
          <button type="submit" className="h-10 px-4 bg-green-600 text-white font-medium rounded-md shadow-md hover:bg-green-700 transition">
            ✅ ยืนยัน
          </button>
          <label className="text-sm font-medium flex flex-col gap-1">
            🎯 โปะก้อนไหนก่อน
            <select
              value={strategy}
              onChange={(e) => setStrategy(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-base"
            >
              {Object.entries(STRATEGIES).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
        </form>
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
