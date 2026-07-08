import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { formatDatetime } from '../../lib/utils'
import { ShieldCheck, Download, ChevronDown, ChevronUp } from 'lucide-react'

export default function Audit() {
  const [expanded, setExpanded] = useState<number | null>(null)
  const [filters, setFilters] = useState({ from: '', to: '', table: '', action: '' })

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['audit-logs', filters],
    queryFn: async () => {
      let q = supabase.from('audit_logs').select('*').order('changed_at', { ascending: false }).limit(100)
      if (filters.from) q = q.gte('changed_at', filters.from)
      if (filters.to) q = q.lte('changed_at', filters.to + 'T23:59:59')
      if (filters.table) q = q.eq('table_name', filters.table)
      if (filters.action) q = q.eq('action', filters.action)
      const { data } = await q
      return data ?? []
    },
  })

  const actionColor: Record<string, string> = {
    INSERT: 'badge-green', UPDATE: 'badge-blue', DELETE: 'badge-red'
  }

  function exportCSV() {
    const rows = [['ID','Tabela','Registo','Ação','Utilizador','Data'].join(','),
      ...logs.map((l: any) => [l.id, l.table_name, l.record_id, l.action, l.changed_by ?? '', l.changed_at].join(','))]
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'audit-log.csv'; a.click()
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Auditoria</h1>
          <p className="text-sm text-slate-500 mt-0.5">{logs.length} registos encontrados</p>
        </div>
        <button onClick={exportCSV} className="btn-secondary text-sm"><Download size={15} /> Exportar CSV</button>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-5">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Filtros</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div><label className="label">De</label><input type="date" value={filters.from} onChange={e => setFilters(f => ({ ...f, from: e.target.value }))} className="input h-8 text-xs" /></div>
          <div><label className="label">Até</label><input type="date" value={filters.to} onChange={e => setFilters(f => ({ ...f, to: e.target.value }))} className="input h-8 text-xs" /></div>
          <div>
            <label className="label">Tabela</label>
            <select value={filters.table} onChange={e => setFilters(f => ({ ...f, table: e.target.value }))} className="input h-8 text-xs">
              <option value="">Todas</option>
              <option value="requests">Solicitações</option>
              <option value="approvals">Aprovações</option>
              <option value="settlements">Prestações</option>
              <option value="payment_records">Pagamentos</option>
              <option value="profiles">Perfis</option>
            </select>
          </div>
          <div>
            <label className="label">Ação</label>
            <select value={filters.action} onChange={e => setFilters(f => ({ ...f, action: e.target.value }))} className="input h-8 text-xs">
              <option value="">Todas</option>
              <option value="INSERT">Criação</option>
              <option value="UPDATE">Alteração</option>
              <option value="DELETE">Eliminação</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-slate-400">A carregar registos...</div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center py-12">
            <ShieldCheck size={32} className="text-slate-200 mb-3" />
            <p className="text-sm text-slate-400">Nenhum registo encontrado</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Data / Hora</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Tabela</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Ação</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Campos alterados</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Utilizador</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {logs.map((log: any) => (
                <>
                  <tr key={log.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => setExpanded(expanded === log.id ? null : log.id)}>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{formatDatetime(log.changed_at)}</td>
                    <td className="px-4 py-3 text-xs font-mono text-slate-700">{log.table_name}</td>
                    <td className="px-4 py-3"><span className={`badge ${actionColor[log.action] ?? 'badge-gray'}`}>{log.action}</span></td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {log.changed_fields?.join(', ') || '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 font-mono">{log.changed_by ? log.changed_by.slice(0, 8) + '...' : 'sistema'}</td>
                    <td className="px-4 py-3 text-slate-400">
                      {expanded === log.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </td>
                  </tr>
                  {expanded === log.id && (
                    <tr key={`${log.id}-expanded`} className="bg-slate-50">
                      <td colSpan={6} className="px-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                          {log.old_values && (
                            <div>
                              <p className="text-[10px] font-semibold text-slate-400 uppercase mb-2">Valores anteriores</p>
                              <pre className="text-[10px] font-mono bg-red-50 border border-red-100 rounded-lg p-3 overflow-x-auto text-red-800 max-h-40">
                                {JSON.stringify(log.old_values, null, 2)}
                              </pre>
                            </div>
                          )}
                          {log.new_values && (
                            <div>
                              <p className="text-[10px] font-semibold text-slate-400 uppercase mb-2">Valores novos</p>
                              <pre className="text-[10px] font-mono bg-teal-50 border border-teal-100 rounded-lg p-3 overflow-x-auto text-teal-800 max-h-40">
                                {JSON.stringify(log.new_values, null, 2)}
                              </pre>
                            </div>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-2">Registo: {log.record_id} · IP: {log.ip_address ?? '—'} · Role: {log.changed_by_role ?? '—'}</p>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
