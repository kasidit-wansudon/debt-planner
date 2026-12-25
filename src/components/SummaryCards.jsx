import { MAX_MONTHS } from '../utils/calculatePlans'

const money = (n) => `${Math.round(n).toLocaleString()} บาท`
const duration = (months) => `${Math.floor(months / 12)} ปี ${months % 12} เดือน`

export default function SummaryCards({ summary, planType }) {
  const { paidOff, neverPaid, highestInterestDebt, largestDebt } = summary

  return (
    <>
      {!paidOff && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-4 text-sm font-medium">
          ⚠️ จ่ายเท่านี้หนี้ไม่หมดภายใน {MAX_MONTHS / 12} ปี เพราะยอดจ่ายแทบไม่พอค่าดอกเบี้ย: {neverPaid.join(', ')}
        </div>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card label="💸 ยอดหนี้รวม" value={money(summary.totalDebt)} />
        <Card label="📋 จำนวนหนี้ทั้งหมด" value={`${summary.debtCount} รายการ`} />
        <Card label="📆 ชำระขั้นต่ำรวม/เดือน" value={money(summary.totalMinPayment)} />
        <Card label="⏱️ เวลาปลดหนี้" value={paidOff ? duration(summary.months) : 'ไม่หมด'} />
        <Card label="💰 ดอกเบี้ยรวม" value={paidOff ? money(summary.totalInterest) : 'เพิ่มขึ้นเรื่อย ๆ'} />
        {planType === 'accelerated' && paidOff && (
          <>
            <Card
              label="🎯 ประหยัดดอกเบี้ยได้"
              value={summary.minimumPaidOff ? money(summary.savedInterest) : 'แผนขั้นต่ำปลดหนี้ไม่ได้เลย'}
            />
            {summary.minimumPaidOff && <Card label="🚀 ปลดหนี้เร็วขึ้น" value={duration(summary.fasterMonths)} />}
          </>
        )}
        <Card label="📊 ดอกเบี้ยเฉลี่ย (ถ่วงตามยอดหนี้)" value={`${summary.averageInterest.toFixed(2)}%`} />
        <Card label="🔥 หนี้ดอกเบี้ยสูงสุด" value={`${highestInterestDebt.name} (${highestInterestDebt.interestRate}%)`} />
        <Card label="🏦 หนี้ก้อนใหญ่ที่สุด" value={`${largestDebt.name} (${money(largestDebt.amount)})`} />
      </div>
    </>
  )
}

function Card({ label, value }) {
  return (
    <div className="bg-white shadow rounded-xl p-4">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-lg font-bold mt-1 break-words">{value}</div>
    </div>
  )
}
