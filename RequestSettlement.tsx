import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { getRoleLabel, getInitials } from '../../lib/utils'
import { UserPlus, Search, ToggleLeft, ToggleRight, Edit } from 'lucide-react'
import type { Profile, Role } from '../../types'

export default function AdminUsers() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Profile | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [form, setForm] = useState({ full_name: '', email: '', job_title: '', job_level: 'pleno', role_id: '', department_id: '', cost_center_id: '', manager_id: '' })

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const { data } = await supabase.from('profiles')
        .select('*, role:roles(*), department:departments(*)')
        .order('full_name')
      return (data ?? []) as Profile[]
    },
  })
  const { data: roles = [] } = useQuery({ queryKey: ['roles'], queryFn: async () => { const { data } = await supabase.from('roles').select('*'); return data ?? [] } })
  const { data: departments = [] } = useQuery({ queryKey: ['departments'], queryFn: async () => { const { data } = await supabase.from('departments').select('*').eq('is_active', true); return data ?? [] } })
  const { data: costCenters = [] } = useQuery({ queryKey: ['cost-centers'], queryFn: async () => { const { data } = await supabase.from('cost_centers').select('*').eq('is_active', true); return data ?? [] } })

  const toggle = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      await supabase.from('profiles').update({ is_active }).eq('id', id)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  })

  const updateUser = useMutation({
    mutationFn: async (data: any) => {
      await supabase.from('profiles').update(data).eq('id', editing!.id)
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); setEditing(null) },
  })

  const filtered = users.filter(u => !search || u.full_name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Gestão de Utilizadores</h1>
          <p className="text-sm text-slate-500 mt-0.5">{users.length} colaboradores registados</p>
        </div>
        <button onClick={() => setShowNew(true)} className="btn-primary"><UserPlus size={16} /> Convidar colaborador</button>
      </div>

      <div className="relative mb-4">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar por nome ou e-mail..." className="input pl-9 h-9 text-sm" />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Colaborador</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Perfil</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Departamento</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Saldo devedor</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Estado</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map(u => (
              <tr key={u.id} className={`hover:bg-slate-50 transition-colors ${!u.is_active ? 'opacity-50' : ''}`}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-navy-50 text-navy-600 flex items-center justify-center text-xs font-semibold flex-shrink-0">
                      {getInitials(u.full_name)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">{u.full_name}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="badge badge-navy text-[10px]">{u.role ? getRoleLabel(u.role.name as Role) : '—'}</span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{u.department?.name ?? '—'}</td>
                <td className="px-4 py-3">
                  {u.outstanding_balance > 0
                    ? <span className="text-xs font-semibold text-red-600">{u.outstanding_balance.toLocaleString('pt-MZ', { style: 'currency', currency: 'MZN' })}</span>
                    : <span className="text-xs text-slate-400">—</span>
                  }
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${u.is_active ? 'badge-green' : 'badge-gray'}`}>{u.is_active ? 'Activo' : 'Inactivo'}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setEditing(u); setForm({ full_name: u.full_name, email: u.email, job_title: u.job_title ?? '', job_level: u.job_level ?? 'pleno', role_id: u.role_id ?? '', department_id: u.department_id ?? '', cost_center_id: u.cost_center_id ?? '', manager_id: u.manager_id ?? '' }) }}
                      className="text-slate-400 hover:text-navy-600 transition-colors"><Edit size={14} /></button>
                    <button onClick={() => toggle.mutate({ id: u.id, is_active: !u.is_active })} className="text-slate-400 hover:text-navy-600 transition-colors">
                      {u.is_active ? <ToggleRight size={18} className="text-teal-500" /> : <ToggleLeft size={18} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-modal w-full max-w-lg p-6">
            <h2 className="text-base font-semibold text-slate-800 mb-4">Editar colaborador — {editing.full_name}</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2"><label className="label">Nome completo</label><input value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} className="input" /></div>
              <div><label className="label">Cargo</label><input value={form.job_title} onChange={e => setForm(f => ({ ...f, job_title: e.target.value }))} className="input" /></div>
              <div><label className="label">Nível</label>
                <select value={form.job_level} onChange={e => setForm(f => ({ ...f, job_level: e.target.value }))} className="input">
                  {['junior','pleno','senior','manager','director','c_level'].map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div><label className="label">Perfil de acesso</label>
                <select value={form.role_id} onChange={e => setForm(f => ({ ...f, role_id: e.target.value }))} className="input">
                  <option value="">Selecionar...</option>
                  {roles.map((r: any) => <option key={r.id} value={r.id}>{r.display_name}</option>)}
                </select>
              </div>
              <div><label className="label">Departamento</label>
                <select value={form.department_id} onChange={e => setForm(f => ({ ...f, department_id: e.target.value }))} className="input">
                  <option value="">Selecionar...</option>
                  {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div><label className="label">Centro de custo</label>
                <select value={form.cost_center_id} onChange={e => setForm(f => ({ ...f, cost_center_id: e.target.value }))} className="input">
                  <option value="">Selecionar...</option>
                  {costCenters.map((cc: any) => <option key={cc.id} value={cc.id}>{cc.code} — {cc.name}</option>)}
                </select>
              </div>
              <div><label className="label">Gestor directo</label>
                <select value={form.manager_id} onChange={e => setForm(f => ({ ...f, manager_id: e.target.value }))} className="input">
                  <option value="">Selecionar...</option>
                  {users.filter(u => u.id !== editing.id).map(u => <option key={u.id} value={u.id}>{u.full_name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setEditing(null)} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={() => updateUser.mutate(form)} disabled={updateUser.isPending} className="btn-primary flex-1">Guardar alterações</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
