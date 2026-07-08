import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { formatDate, getCategoryLabel } from '../../lib/utils'
import { Plus, CheckCircle } from 'lucide-react'
import { useState } from 'react'
import type { TEPolicy } from '../../types'

export default function AdminPolicies() {
  const { profile } = useAuth()
  const qc = useQueryClient()
  const [showNew, setShowNew] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', effective_from: '', effective_until: '' })

  const { data: policies = [] } = useQuery({
    queryKey: ['policies'],
    queryFn: async () => {
      const { data } = await supabase.from('te_policies').select('*, rules:policy_rules(*)').order('created_at', { ascending: false })
      return (data ?? []) as TEPolicy[]
    },
  })

  const create = useMutation({
    mutationFn: async () => {
      await supabase.from('te_policies').insert({ ...form, created_by: profile!.id })
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['policies'] }); setShowNew(false); setForm({ name: '', description: '', effective_from: '', effective_until: '' }) },
  })

  const activate = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from('te_policies').update({ is_active: false }).neq('id', id)
      await supabase.from('te_policies').update({ is_active: true }).eq('id', id)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['policies'] }),
  })

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Políticas T&E</h1>
          <p className="text-sm text-slate-500 mt-0.5">Regras e limites de despesas corporativas</p>
        </div>
        <button onClick={() => setShowNew(true)} className="btn-primary"><Plus size={16} /> Nova política</button>
      </div>

      <div className="space-y-4">
        {policies.map(p => (
          <div key={p.id} className={`card p-5 ${p.is_active ? 'border-teal-200' : ''}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-base font-semibold text-slate-800">{p.name}</h3>
                  {p.is_active && <span className="badge badge-green"><CheckCircle size={10} /> Activa</span>}
                </div>
                <p className="text-xs text-slate-500">{p.description}</p>
                <p className="text-xs text-slate-400 mt-1">Vigência: {formatDate(p.effective_from)} → {p.effective_until ? formatDate(p.effective_until) : 'Indefinido'}</p>
              </div>
              {!p.is_active && (
                <button onClick={() => activate.mutate(p.id)} className="btn-secondary text-xs">Activar</button>
              )}
            </div>
            {p.rules && p.rules.length > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-100">
                <p className="text-xs font-medium text-slate-500 mb-2">{p.rules.length} regras configuradas</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {p.rules.slice(0, 6).map(r => (
                    <div key={r.id} className="bg-slate-50 rounded-lg p-2 text-xs">
                      <p className="font-medium text-slate-700">{getCategoryLabel(r.category)}</p>
                      {r.max_amount_per_item && <p className="text-slate-500">Máx/item: {r.max_amount_per_item.toLocaleString()} MT</p>}
                      {r.max_amount_per_month && <p className="text-slate-500">Máx/mês: {r.max_amount_per_month.toLocaleString()} MT</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-modal w-full max-w-md p-6">
            <h2 className="text-base font-semibold text-slate-800 mb-4">Nova política T&E</h2>
            <div className="space-y-3">
              <div><label className="label">Nome da política *</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input" placeholder="Ex: Política T&E 2025" /></div>
              <div><label className="label">Descrição</label><textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input resize-none h-16" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Data de início *</label><input type="date" value={form.effective_from} onChange={e => setForm(f => ({ ...f, effective_from: e.target.value }))} className="input" /></div>
                <div><label className="label">Data de fim</label><input type="date" value={form.effective_until} onChange={e => setForm(f => ({ ...f, effective_until: e.target.value }))} className="input" /></div>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowNew(false)} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={() => create.mutate()} disabled={!form.name || !form.effective_from || create.isPending} className="btn-primary flex-1">Criar política</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
