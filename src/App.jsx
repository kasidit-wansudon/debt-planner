import { useEffect, useMemo, useState } from 'react'
import DebtList from './components/DebtList'
import DebtFormModal from './components/DebtFormModal'
import PlanSwitcher from './components/PlanSwitcher'
import SummaryCards from './components/SummaryCards'
import EChartsSection from './components/EChartsSection'
import TimelineTable from './components/TimelineTable'
import TipsSection from './components/TipsSection'
import { calculatePlanSummary, getChartData } from './utils/calculatePlans'
import { loadData, saveData } from './utils/storage'

export default function App() {
  const [data, setData] = useState(loadData)
  const [planType, setPlanType] = useState('minimum')
  const [form, setForm] = useState(null) // null, 'new' or the debt being edited
  const [deleteId, setDeleteId] = useState(null)
  const { debts, monthlyBudget, strategy } = data

  useEffect(() => saveData(data), [data])

  const change = (part) => setData((prev) => ({ ...prev, ...part }))
  const options = useMemo(() => ({ planType, monthlyBudget, strategy }), [planType, monthlyBudget, strategy])
  const summary = useMemo(() => calculatePlanSummary(debts, options), [debts, options])
  const charts = useMemo(() => getChartData(debts, options), [debts, options])

  const saveDebt = (debt) => {
    change({
      debts: form === 'new' ? [...debts, { ...debt, id: Date.now() }] : debts.map((d) => (d.id === debt.id ? debt : d)),
    })
    setForm(null)
  }

  const moveDebt = (index, step) => {
    const next = [...debts]
    ;[next[index], next[index + step]] = [next[index + step], next[index]]
    change({ debts: next })
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 px-4 py-6 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold">📊 วางแผนปลดหนี้อัจฉริยะ</h1>
          <p className="text-sm text-gray-600 mt-1">ข้อมูลเก็บไว้ในเบราว์เซอร์นี้เท่านั้น ไม่ถูกส่งไปที่ไหน ตัวเลขเป็นการประมาณ</p>
        </header>

        <PlanSwitcher
          planType={planType}
          setPlanType={setPlanType}
          monthlyBudget={monthlyBudget}
          setMonthlyBudget={(value) => change({ monthlyBudget: value })}
          strategy={strategy}
          setStrategy={(value) => change({ strategy: value })}
          minMonthlyBudget={summary.totalMinPayment}
        />

        <div className="my-6 text-right">
          <button
            type="button"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-xl shadow"
            onClick={() => setForm('new')}
          >
            ➕ เพิ่มหนี้ใหม่
          </button>
        </div>

        {debts.length > 0 && <SummaryCards summary={summary} planType={planType} />}

        <div className="mt-8">
          <DebtList
            debts={debts}
            sortable={planType === 'accelerated' && strategy === 'manual'}
            onMove={moveDebt}
            onEdit={setForm}
            onDeleteConfirm={setDeleteId}
          />
        </div>

        {debts.length > 0 && (
          <>
            <div className="mt-10">
              <EChartsSection {...charts} />
            </div>
            <div className="mt-10">
              <TimelineTable schedule={summary.schedule} />
            </div>
          </>
        )}

        <div className="mt-10">
          <TipsSection />
        </div>
      </div>

      {form && <DebtFormModal closeModal={() => setForm(null)} saveDebt={saveDebt} editDebt={form === 'new' ? null : form} />}

      {deleteId !== null && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
          <div role="dialog" aria-label="ยืนยันการลบ" className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-lg font-semibold text-red-600 mb-4">⚠️ ยืนยันการลบ</h2>
            <p className="text-sm text-gray-700 mb-6">
              ลบ “{debts.find((d) => d.id === deleteId)?.name}” ออกจากรายการ?
            </p>
            <div className="flex justify-end gap-3">
              <button type="button" className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300" onClick={() => setDeleteId(null)}>
                ยกเลิก
              </button>
              <button
                type="button"
                className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700"
                onClick={() => {
                  change({ debts: debts.filter((d) => d.id !== deleteId) })
                  setDeleteId(null)
                }}
              >
                ลบเลย
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
