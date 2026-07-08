import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { formatCurrency, formatDate, getStatusLabel, getStatusColor } from '../../lib/utils'
import { Link } from 'react-router-dom'
import type { Request } from '../../types'

export default function FinanceReimbursements() {
  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['finance-reimbursements'],
    queryFn: async () => {
      const { data } = await supabase.from('requests')
        .select('*, requester:profiles!requester_id(full_name, email)')
        .eq('request_type', 'reimbursement')
        .in('status', ['pending_n2', 'advance_pending_payment', 'approved'])
        .order('submitted_at', { ascending: false })
      return (data ?? []) as Request[]
    },
  })

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-800">Reembolsos</h1>
        <p className="text-sm text-slate-500 mt-0.5">Pedidos de reembolso aguardando aprovação ou pagamento</p>
      </div>
      <div className="card overflow-hidden">
        {isLoading ? <div className="p-8 text-center text-sm text-slate-400">A carregar...</div> : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Colaborador</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Descrição</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Valor</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Submetido em</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {requests.map(r => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-slate-800">{(r as any).requester?.full_name}</p>
                    <p className="text-xs text-slate-400">{(r as any).requester?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 max-w-xs truncate">{r.title}</td>
                  <td className="px-4 py-3 text-sm font-bold text-teal-600">{formatCurrency(r.total_estimated)}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDate(r.submitted_at)}</td>
                  <td className="px-4 py-3"><span className={`badge ${getStatusColor(r.status)}`}>{getStatusLabel(r.status)}</span></td>
                  <td className="px-4 py-3"><Link to={`/requests/${r.id}`} className="text-xs text-navy-600 hover:underline font-medium">Ver detalhes</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
