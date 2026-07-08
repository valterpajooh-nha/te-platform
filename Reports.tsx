import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Plane, Mail, ArrowRight, Loader2 } from 'lucide-react'

export default function Login() {
  const { session, signInWithGoogle, signInWithMagicLink } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (session) return <Navigate to="/" replace />

  async function handleGoogle() {
    setLoading(true)
    try { await signInWithGoogle() }
    catch { setError('Erro ao conectar com Google. Tente novamente.') }
    finally { setLoading(false) }
  }

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    setError('')
    try {
      await signInWithMagicLink(email)
      setSent(true)
    } catch {
      setError('Erro ao enviar link. Verifique o e-mail e tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-600 via-navy-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white/10 rounded-2xl mb-4 backdrop-blur">
            <Plane className="w-7 h-7 text-teal-400" />
          </div>
          <h1 className="text-2xl font-semibold text-white">T&E Platform</h1>
          <p className="text-navy-100 text-sm mt-1">Gestão de Viagens e Despesas Corporativas</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-modal p-8">
          {sent ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-6 h-6 text-teal-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-800 mb-2">Link enviado!</h2>
              <p className="text-slate-500 text-sm">
                Enviámos um link de acesso para <strong>{email}</strong>. Verifique a sua caixa de entrada.
              </p>
              <button onClick={() => setSent(false)} className="mt-4 text-sm text-navy-600 hover:underline">
                Usar outro e-mail
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-semibold text-slate-800 mb-6">Entrar na plataforma</h2>

              {/* Google */}
              <button onClick={handleGoogle} disabled={loading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors mb-4">
                <svg width="18" height="18" viewBox="0 0 18 18">
                  <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/>
                  <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/>
                  <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/>
                  <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"/>
                </svg>
                Entrar com Google
              </button>

              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-slate-100" />
                <span className="text-xs text-slate-400">ou acesso por e-mail</span>
                <div className="flex-1 h-px bg-slate-100" />
              </div>

              {/* Magic Link */}
              <form onSubmit={handleMagicLink} className="space-y-3">
                <div>
                  <label className="label">E-mail corporativo</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    className="input" placeholder="nome@empresa.co.mz" required />
                </div>
                {error && <p className="text-xs text-red-500">{error}</p>}
                <button type="submit" disabled={loading || !email} className="btn-primary w-full justify-center">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  Enviar link de acesso
                </button>
              </form>
            </>
          )}
        </div>

        <p className="text-center text-xs text-navy-200 mt-6">
          Acesso restrito a colaboradores autorizados
        </p>
      </div>
    </div>
  )
}
