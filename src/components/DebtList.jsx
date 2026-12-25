import { ArrowDown, ArrowUp, Edit2, X } from 'lucide-react'

export default function DebtList({ debts, sortable, onMove, onEdit, onDeleteConfirm }) {
  if (!debts.length) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-md text-center text-gray-600">
        ยังไม่มีรายการหนี้ กด “เพิ่มหนี้ใหม่” เพื่อเริ่มวางแผน
      </div>
    )
  }
  return (
    <div className="space-y-4">
      {debts.map((debt, index) => (
        <div key={debt.id} className="p-4 rounded-xl shadow-md bg-white">
          <div className="flex justify-between items-center mb-2 gap-2">
            <h3 className="text-lg font-semibold break-words min-w-0">{debt.name}</h3>
            <div className="flex">
              {sortable && (
                <>
                  <IconButton label={`เลื่อน ${debt.name} ขึ้น`} disabled={index === 0} onClick={() => onMove(index, -1)}>
                    <ArrowUp size={18} />
                  </IconButton>
                  <IconButton label={`เลื่อน ${debt.name} ลง`} disabled={index === debts.length - 1} onClick={() => onMove(index, 1)}>
                    <ArrowDown size={18} />
                  </IconButton>
                </>
              )}
              <IconButton label={`แก้ไข ${debt.name}`} onClick={() => onEdit(debt)}>
                <Edit2 size={18} />
              </IconButton>
              <IconButton label={`ลบ ${debt.name}`} onClick={() => onDeleteConfirm(debt.id)}>
                <X size={18} />
              </IconButton>
            </div>
          </div>
          <div className="text-sm text-gray-600 space-y-1">
            <p>💳 ประเภท: {debt.type}</p>
            <p>💰 ยอดหนี้: {debt.amount.toLocaleString()} บาท</p>
            <p>📈 ดอกเบี้ย: {debt.interestRate}% ต่อปี</p>
            <p>📆 จ่ายขั้นต่ำ: {debt.minPayment.toLocaleString()} บาท/เดือน</p>
          </div>
        </div>
      ))}
    </div>
  )
}

function IconButton({ label, children, ...props }) {
  return (
    <button type="button" aria-label={label} title={label} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-25" {...props}>
      {children}
    </button>
  )
}
