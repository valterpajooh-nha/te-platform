import { cn } from '../../lib/utils'
import { X, CheckCircle, AlertTriangle, Info, XCircle } from 'lucide-react'
import { useState } from 'react'

// ─── MODAL ───────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, size = 'md' }: {
  open: boolean; onClose: () => void; title: string
  children: React.ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl'
}) {
  if (!open) return null
  const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('relative bg-white rounded-2xl shadow-modal w-full', sizes[size])}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-800">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

// ─── DRAWER ──────────────────────────────────────────────────
export function Drawer({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-xl bg-white h-full flex flex-col shadow-modal overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 flex-shrink-0">
          <h2 className="text-base font-semibold text-slate-800">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  )
}

// ─── TOAST ───────────────────────────────────────────────────
type ToastType = 'success' | 'error' | 'warning' | 'info'
export function Toast({ message, type = 'success', onClose }: {
  message: string; type?: ToastType; onClose: () => void
}) {
  const config = {
    success: { icon: <CheckCircle size={16} />, cls: 'bg-teal-50 border-teal-200 text-teal-800' },
    error:   { icon: <XCircle size={16} />,     cls: 'bg-red-50 border-red-200 text-red-800' },
    warning: { icon: <AlertTriangle size={16} />,cls: 'bg-amber-50 border-amber-200 text-amber-800' },
    info:    { icon: <Info size={16} />,         cls: 'bg-blue-50 border-blue-200 text-blue-800' },
  }
  const { icon, cls } = config[type]
  return (
    <div className={cn('fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl border shadow-card text-sm font-medium', cls)}>
      {icon}{message}
      <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100"><X size={14} /></button>
    </div>
  )
}

export function useToast() {
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null)
  const show = (message: string, type: ToastType = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }
  const ToastEl = toast ? <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /> : null
  return { show, ToastEl }
}

// ─── CONFIRM DIALOG ──────────────────────────────────────────
export function ConfirmDialog({ open, onClose, onConfirm, title, message, danger = false }: {
  open: boolean; onClose: () => void; onConfirm: () => void
  title: string; message: string; danger?: boolean
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="text-sm text-slate-600 mb-5">{message}</p>
      <div className="flex gap-2 justify-end">
        <button onClick={onClose} className="btn-secondary text-sm">Cancelar</button>
        <button onClick={onConfirm} className={danger ? 'btn-danger text-sm' : 'btn-primary text-sm'}>Confirmar</button>
      </div>
    </Modal>
  )
}

// ─── STATUS BADGE ────────────────────────────────────────────
export function StatusBadge({ status }: { status: string }) {
  const { getStatusColor, getStatusLabel } = require('../../lib/utils')
  return <span className={`badge ${getStatusColor(status)}`}>{getStatusLabel(status)}</span>
}

// ─── EMPTY STATE ─────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }: {
  icon: React.ReactNode; title: string; description?: string; action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mb-4">
        {icon}
      </div>
      <p className="text-sm font-medium text-slate-700 mb-1">{title}</p>
      {description && <p className="text-xs text-slate-400 max-w-xs mb-4">{description}</p>}
      {action}
    </div>
  )
}

// ─── PAGE HEADER ─────────────────────────────────────────────
export function PageHeader({ title, subtitle, actions }: {
  title: string; subtitle?: string; actions?: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-800">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 ml-4">{actions}</div>}
    </div>
  )
}

// ─── SECTION ─────────────────────────────────────────────────
export function Section({ title, children, className }: {
  title?: string; children: React.ReactNode; className?: string
}) {
  return (
    <div className={cn('card p-5', className)}>
      {title && <h3 className="text-sm font-semibold text-slate-800 mb-4">{title}</h3>}
      {children}
    </div>
  )
}

// ─── FIELD DISPLAY ───────────────────────────────────────────
export function FieldRow({ label, value }: { label: string; value?: string | null | React.ReactNode }) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-slate-50 last:border-0 gap-3">
      <span className="text-xs text-slate-500 flex-shrink-0">{label}</span>
      <span className="text-xs font-medium text-slate-800 text-right">{value ?? '—'}</span>
    </div>
  )
}

// ─── SLA BADGE ───────────────────────────────────────────────
export function SLABadge({ dueAt }: { dueAt: string | null }) {
  const { getSLAStatus } = require('../../lib/utils')
  const status = getSLAStatus(dueAt)
  if (status === 'ok') return <span className="badge badge-green">No prazo</span>
  if (status === 'warning') return <span className="badge badge-yellow">A vencer</span>
  return <span className="badge badge-red">SLA expirado</span>
}

// ─── AVATAR ──────────────────────────────────────────────────
export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const { getInitials } = require('../../lib/utils')
  const sizes = { sm: 'w-6 h-6 text-[10px]', md: 'w-8 h-8 text-xs', lg: 'w-10 h-10 text-sm' }
  return (
    <div className={cn('rounded-full bg-navy-50 text-navy-600 flex items-center justify-center font-semibold flex-shrink-0', sizes[size])}>
      {getInitials(name)}
    </div>
  )
}
