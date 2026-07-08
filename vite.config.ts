import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { formatCurrency, formatDate } from '../../lib/utils'
import { AlertCircle, CheckCircle } from 'lucide-react'
import type { OutstandingBalance } from '../../types'

export default function FinanceBalances() {
  const { data: balances = [], isLoading } = useQuery({
    queryKey: ['outstanding-balances-full'],
    queryFn: async () => {
      const { data } = await supabase.from('outstanding_balances').select('*').order('outstanding_amount', { ascending: false })
      return (data ?? []) as OutstandingBalance[]
    },
  })

  const totalOpen = balances.reduce((s, b) => s + b.outstanding_amount, 0)
  const overdue = balances.filter(b => b.oldest_open_since && (Date.now() - new Date(b.oldest_open_since).getTime()) > 15 * 86400000)

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-800">Saldos Devedores</h1>
        <p className="text-sm text-slate-500 mt-0.5">Adiantamentos pagos com prestação de contas pendente</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="card p-4 border-red-100">
          <p className="text-xs text-slate-400 mb-1">Total em aberto</p>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(totalOpen)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-400 mb-1">Representantes com saldo</p>
          <p className="text-2xl font-bold text-slate-800">{balances.length}</p>
        </div>
        <div className="card p-4 border-amber-100">
          <p className="text-xs text-slate-400 mb-1">Em atraso (&gt;15 dias)</p>
          <p className="text-2xl font-bold text-amber-600">{overdue.length}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-slate-400">A carregar...</div>
        ) : balances.length === 0 ? (
          <div className="flex flex-col items-center py-16">
            <CheckCircle size={32} className="text-teal-200 mb-3" />
            <p className="text-sm text-slate-500">Nenhum saldo devedor em aberto 🎉</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Colaborador</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Departamento</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Adiantamentos</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Total avançado</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Saldo devedor</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Em aberto desde</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {balances.map(b => {
                const daysOpen = b.oldest_open_since ? Math.floor((Date.now() - new Date(b.oldest_open_since).getTime()) / 86400000) : 0
                const isOverdue = daysOpen > 15
                return (
                  <tr key={b.profile_id} className={`hover:bg-slate-50 ${isOverdue ? 'bg-red-50/30' : ''}`}>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-slate-800">{b.full_name}</p>
                      <p className="text-xs text-slate-400">{b.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{b.department ?? '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{b.open_advances} em aberto</td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-800">{formatCurrency(b.total_advanced)}</td>
                    <td className="px-4 py-3 text-sm font-bold text-red-600">{formatCurrency(b.outstanding_amount)}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {b.oldest_open_since ? `${formatDate(b.oldest_open_since)} (${daysOpen} dias)` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {isOverdue
                        ? <span className="badge badge-red"><AlertCircle size={10} /> Atrasado</span>
                        : daysOpen > 10
                        ? <span className="badge badge-yellow">A vencer</span>
                        : <span className="badge badge-blue">Em prazo</span>
                      }
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
