import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './hooks/useAuth'
import ProtectedRoute from './components/auth/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'
import Login from './pages/auth/Login'
import Callback from './pages/auth/Callback'
import Dashboard from './pages/dashboard/Dashboard'
import './styles/globals.css'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } }
})

// Lazy placeholders for modules being built
import { lazy, Suspense } from 'react'
import { Loader2 } from 'lucide-react'

const RequestsList       = lazy(() => import('./pages/requests/RequestsList'))
const RequestNew         = lazy(() => import('./pages/requests/RequestNew'))
const RequestDetail      = lazy(() => import('./pages/requests/RequestDetail'))
const RequestSettlement  = lazy(() => import('./pages/requests/RequestSettlement'))
const Approvals          = lazy(() => import('./pages/approvals/Approvals'))
const FinanceAdvances    = lazy(() => import('./pages/finance/FinanceAdvances'))
const FinanceReimb       = lazy(() => import('./pages/finance/FinanceReimbursements'))
const FinanceBalances    = lazy(() => import('./pages/finance/FinanceBalances'))
const Reports            = lazy(() => import('./pages/reports/Reports'))
const Audit              = lazy(() => import('./pages/audit/Audit'))
const AdminUsers         = lazy(() => import('./pages/admin/AdminUsers'))
const AdminPolicies      = lazy(() => import('./pages/admin/AdminPolicies'))
const Settings           = lazy(() => import('./pages/settings/Settings'))
const Notifications      = lazy(() => import('./pages/notifications/Notifications'))

function Loading() {
  return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-6 h-6 animate-spin text-navy-600" />
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/auth/callback" element={<Callback />} />
            <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="requests" element={<Suspense fallback={<Loading />}><RequestsList /></Suspense>} />
              <Route path="requests/new" element={<Suspense fallback={<Loading />}><RequestNew /></Suspense>} />
              <Route path="requests/:id" element={<Suspense fallback={<Loading />}><RequestDetail /></Suspense>} />
              <Route path="requests/:id/settlement" element={<Suspense fallback={<Loading />}><RequestSettlement /></Suspense>} />
              <Route path="approvals" element={<ProtectedRoute allowedRoles={['manager','finance','admin']}><Suspense fallback={<Loading />}><Approvals /></Suspense></ProtectedRoute>} />
              <Route path="finance/advances" element={<ProtectedRoute allowedRoles={['finance','admin']}><Suspense fallback={<Loading />}><FinanceAdvances /></Suspense></ProtectedRoute>} />
              <Route path="finance/reimbursements" element={<ProtectedRoute allowedRoles={['finance','admin']}><Suspense fallback={<Loading />}><FinanceReimb /></Suspense></ProtectedRoute>} />
              <Route path="finance/balances" element={<ProtectedRoute allowedRoles={['finance','admin']}><Suspense fallback={<Loading />}><FinanceBalances /></Suspense></ProtectedRoute>} />
              <Route path="reports" element={<ProtectedRoute allowedRoles={['manager','finance','admin']}><Suspense fallback={<Loading />}><Reports /></Suspense></ProtectedRoute>} />
              <Route path="audit" element={<ProtectedRoute allowedRoles={['finance','admin']}><Suspense fallback={<Loading />}><Audit /></Suspense></ProtectedRoute>} />
              <Route path="admin/users" element={<ProtectedRoute allowedRoles={['admin']}><Suspense fallback={<Loading />}><AdminUsers /></Suspense></ProtectedRoute>} />
              <Route path="admin/policies" element={<ProtectedRoute allowedRoles={['finance','admin']}><Suspense fallback={<Loading />}><AdminPolicies /></Suspense></ProtectedRoute>} />
              <Route path="notifications" element={<Suspense fallback={<Loading />}><Notifications /></Suspense>} />
              <Route path="settings" element={<Suspense fallback={<Loading />}><Settings /></Suspense>} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}
