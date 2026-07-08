import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, differenceInHours, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { RequestStatus, ItemCategory, Role, Severity } from '../types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number | null | undefined, currency = 'MZN'): string {
  if (value == null) return '—'
  return new Intl.NumberFormat('pt-MZ', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(value)
}

export function formatDate(date: string | null | undefined): string {
  if (!date) return '—'
  return format(parseISO(date), 'dd MMM yyyy', { locale: ptBR })
}

export function formatDatetime(date: string | null | undefined): string {
  if (!date) return '—'
  return format(parseISO(date), "dd MMM yyyy 'às' HH:mm", { locale: ptBR })
}

export function formatRelative(date: string | null | undefined): string {
  if (!date) return '—'
  return formatDistanceToNow(parseISO(date), { addSuffix: true, locale: ptBR })
}

export function getSLAStatus(dueAt: string | null): 'ok' | 'warning' | 'expired' {
  if (!dueAt) return 'ok'
  const hours = differenceInHours(parseISO(dueAt), new Date())
  if (hours < 0) return 'expired'
  if (hours < 24) return 'warning'
  return 'ok'
}

export function getStatusLabel(status: RequestStatus): string {
  const map: Record<RequestStatus, string> = {
    draft: 'Rascunho',
    submitted: 'Submetido',
    pending_n1: 'Aguardando Gestor',
    pending_n2: 'Aguardando Financeiro',
    pending_cfo: 'Aguardando CFO',
    approved: 'Aprovado',
    rejected: 'Rejeitado',
    cancelled: 'Cancelado',
    advance_pending_payment: 'Adiantamento a Pagar',
    in_progress: 'Em Viagem',
    settlement_pending: 'Prestação Pendente',
    settling: 'Prestação em Curso',
    settled: 'Quitado',
  }
  return map[status] ?? status
}

export function getStatusColor(status: RequestStatus): string {
  const map: Record<RequestStatus, string> = {
    draft: 'badge-gray',
    submitted: 'badge-blue',
    pending_n1: 'badge-yellow',
    pending_n2: 'badge-yellow',
    pending_cfo: 'badge-yellow',
    approved: 'badge-green',
    rejected: 'badge-red',
    cancelled: 'badge-gray',
    advance_pending_payment: 'badge-navy',
    in_progress: 'badge-blue',
    settlement_pending: 'badge-yellow',
    settling: 'badge-blue',
    settled: 'badge-green',
  }
  return map[status] ?? 'badge-gray'
}

export function getCategoryLabel(cat: ItemCategory): string {
  const map: Record<ItemCategory, string> = {
    flight: 'Passagem Aérea',
    hotel: 'Hospedagem',
    ground_transport: 'Transporte Terrestre',
    meal_travel: 'Refeição (Viagem)',
    fuel: 'Combustível',
    toll: 'Pedágio',
    parking: 'Estacionamento',
    supplies: 'Material / Suprimentos',
    entertainment: 'Entretenimento Corporativo',
    gift: 'Presente Corporativo',
    other: 'Outros',
  }
  return map[cat] ?? cat
}

export function getRoleLabel(role: Role): string {
  const map: Record<Role, string> = {
    collaborator: 'Colaborador',
    sales_rep: 'Representante de Vendas',
    manager: 'Gestor Direto',
    finance: 'Financeiro',
    admin: 'Admin',
  }
  return map[role] ?? role
}

export function getSeverityColor(severity: Severity): string {
  return severity === 'high' ? 'badge-red'
       : severity === 'medium' ? 'badge-yellow'
       : 'badge-gray'
}

export function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
}

export function canApproveN1(role: Role): boolean {
  return role === 'manager' || role === 'admin'
}

export function canApproveN2(role: Role): boolean {
  return role === 'finance' || role === 'admin'
}

export function canViewFinance(role: Role): boolean {
  return role === 'finance' || role === 'admin'
}

export function canAdmin(role: Role): boolean {
  return role === 'admin'
}

export function canCreateTravelAdvance(role: Role): boolean {
  return role === 'sales_rep' || role === 'manager' || role === 'finance' || role === 'admin'
}
