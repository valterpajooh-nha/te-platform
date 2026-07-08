import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useNotifications } from '../../hooks/useNotifications'
import { getInitials, getRoleLabel } from '../../lib/utils'
import {
  LayoutDashboard, FilePlus, Files, CheckSquare, Wallet,
  Receipt, AlertCircle, BarChart3, ShieldCheck, Users,
  Settings, LogOut, Bell, ChevronLeft, ChevronRight,
  Plane, Menu
} from 'lucide-react'
import type { Role } from '../../types'

interface NavItem {
  to: string
  icon: React.ReactNode
  label: string
  roles?: Role[]
  badge?: number
}

export default function AppLayout() {
  const { profile, role, signOut } = useAuth()
  const { unreadCount } = useNotifications()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()

  const navItems: NavItem[] = [
    { to: '/', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/requests/new', icon: <FilePlus size={18} />, label: 'Nova solicitação' },
    { to: '/requests', icon: <Files size={18} />, label: 'Minhas solicitações' },
    { to: '/approvals', icon: <CheckSquare size={18} />, label: 'Aprovações', roles: ['manager', 'finance', 'admin'] },
    { to: '/finance/advances', icon: <Wallet size={18} />, label: 'Adiantamentos', roles: ['finance', 'admin'] },
    { to: '/finance/reimbursements', icon: <Receipt size={18} />, label: 'Reembolsos', roles: ['finance', 'admin'] },
    { to: '/finance/balances', icon: <AlertCircle size={18} />, label: 'Saldos devedores', roles: ['finance', 'admin'] },
    { to: '/reports', icon: <BarChart3 size={18} />, label: 'Relatórios', roles: ['manager', 'finance', 'admin'] },
    { to: '/audit', icon: <ShieldCheck size={18} />, label: 'Auditoria', roles: ['finance', 'admin'] },
    { to: '/admin/users', icon: <Users size={18} />, label: 'Usuários', roles: ['admin'] },
    { to: '/settings', icon: <Settings size={18} />, label: 'Configurações' },
  ]

  const visible = navItems.filter(item =>
    !item.roles || (role && item.roles.includes(role))
  )

  function NavGroup({ label, items }: { label?: string; items: NavItem[] }) {
    if (!items.length) return null
    return (
      <div className="mb-1">
        {label && !collapsed && (
          <p className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-widest">{label}</p>
        )}
        {items.map(item => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors mx-1 mb-0.5 ${
                isActive
                  ? 'bg-navy-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
              } ${collapsed ? 'justify-center' : ''}`
            }>
            <span className="flex-shrink-0">{item.icon}</span>
            {!collapsed && <span className="truncate">{item.label}</span>}
            {!collapsed && item.badge && item.badge > 0 && (
              <span className="ml-auto bg-red-100 text-red-600 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </div>
    )
  }

  const general = visible.filter(i => ['/', '/requests/new', '/requests'].includes(i.to))
  const finance = visible.filter(i => ['/approvals', '/finance/advances', '/finance/reimbursements', '/finance/balances'].includes(i.to))
  const analysis = visible.filter(i => ['/reports', '/audit'].includes(i.to))
  const admin_ = visible.filter(i => ['/admin/users'].includes(i.to))
  const config = visible.filter(i => ['/settings'].includes(i.to))

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`
        flex flex-col bg-white border-r border-slate-100 transition-all duration-200 flex-shrink-0
        ${collapsed ? 'w-14' : 'w-56'}
        hidden md:flex
      `}>
        {/* Logo */}
        <div className={`flex items-center gap-2.5 px-3 py-4 border-b border-slate-100 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-7 h-7 bg-navy-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Plane size={14} className="text-teal-400" />
          </div>
          {!collapsed && (
            <div>
              <p className="text-sm font-semibold text-slate-800 leading-none">T&E Platform</p>
              <p className="text-[10px] text-slate-400 mt-0.5">MTM Moçambique</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-1">
          <NavGroup items={general} />
          <NavGroup label="Financeiro" items={finance} />
          <NavGroup label="Análise" items={analysis} />
          <NavGroup label="Admin" items={admin_} />
          <NavGroup items={config} />
        </nav>

        {/* User */}
        <div className={`border-t border-slate-100 p-3 ${collapsed ? 'flex justify-center' : ''}`}>
          {!collapsed && profile && (
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-full bg-navy-50 text-navy-600 flex items-center justify-center text-xs font-semibold flex-shrink-0">
                {getInitials(profile.full_name)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-800 truncate">{profile.full_name}</p>
                <p className="text-[10px] text-slate-400">{role ? getRoleLabel(role) : '—'}</p>
              </div>
            </div>
          )}
          <button onClick={() => signOut().then(() => navigate('/login'))}
            className={`flex items-center gap-2 text-xs text-slate-500 hover:text-red-500 transition-colors ${collapsed ? '' : 'w-full px-2 py-1.5 rounded-lg hover:bg-red-50'}`}>
            <LogOut size={14} />
            {!collapsed && 'Sair'}
          </button>
        </div>

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(!collapsed)}
          className="absolute top-4 -right-3 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-sm hover:bg-slate-50 transition-colors z-10 hidden md:flex">
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-slate-100 px-4 md:px-6 py-3 flex items-center justify-between flex-shrink-0">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-slate-500">
            <Menu size={20} />
          </button>
          <div className="hidden md:block" />
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/notifications')}
              className="relative w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
              <Bell size={17} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {profile && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-navy-50 text-navy-600 flex items-center justify-center text-xs font-semibold">
                  {getInitials(profile.full_name)}
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-medium text-slate-800 leading-none">{profile.full_name}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{role ? getRoleLabel(role) : '—'}</p>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
