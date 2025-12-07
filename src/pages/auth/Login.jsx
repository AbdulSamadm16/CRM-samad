import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import './Login.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn, userProfile } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (userProfile) {
      if (userProfile.role === 'admin') navigate('/dashboard', { replace: true })
      else if (userProfile.role) navigate('/attendance', { replace: true })
    }
  }, [userProfile, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { user, error: signInError } = await signIn(email, password)
      if (signInError) {
        setError(signInError)
        setLoading(false)
        return
      }
      if (!user) {
        setError('Failed to sign in. Please try again.')
        setLoading(false)
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
      setLoading(false)
      console.error('Login error:', err)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative bg-black text-white overflow-hidden">

      {/* Animated Neon Shapes */}
      <div className="absolute inset-0">
        <div className="neon-shape neon-shape1"></div>
        <div className="neon-shape neon-shape2"></div>
        <div className="neon-shape neon-shape3"></div>
      </div>

      <div className="relative z-10 max-w-md w-full bg-gray-900/40 backdrop-blur-3xl rounded-3xl shadow-neon p-10 animate-fadeIn">
        <h2 className="text-3xl font-bold text-center text-cyan-400 mb-2 glow-text">CRM</h2>
        <p className="text-center text-gray-400 text-sm mb-6">
          Login with your give mail by the company
        </p>

        {error && (
          <div className="bg-red-900/30 border border-red-500 text-red-400 px-4 py-3 rounded mb-4 shadow-red animate-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Enter your email"
            className="w-full px-4 py-3 bg-gray-800/70 text-white rounded-xl border border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-400 neon-input"
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter your password"
            className="w-full px-4 py-3 bg-gray-800/70 text-white rounded-xl border border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-400 placeholder-gray-400 neon-input"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl font-bold shadow-neon hover:scale-105 transition transform disabled:opacity-50 disabled:cursor-not-allowed neon-button"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}
