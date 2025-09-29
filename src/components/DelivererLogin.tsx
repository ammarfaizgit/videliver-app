'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import { Truck, User, ArrowLeft } from 'lucide-react'

interface DelivererLoginProps {
  onLogin: (deliverer: {
    id: string
    registration_number: string
    name: string
    contact: string
    location: string
    is_verified: boolean
    is_active: boolean
  }) => void
  onBack: () => void
}

export default function DelivererLogin({ onLogin, onBack }: DelivererLoginProps) {
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/deliverer/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          registrationNumber: registrationNumber
        })
      })

      const data = await response.json()

      if (response.ok) {
        // Store deliverer session
        localStorage.setItem('deliverer_authenticated', 'true')
        localStorage.setItem('deliverer_data', JSON.stringify(data.deliverer))
        onLogin(data.deliverer)
      } else {
        setError(data.error || 'Login failed')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="absolute inset-0 bg-[url('/vitbg.jpeg')] bg-cover bg-center opacity-20 blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-purple-900/60 to-slate-900/80" />
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-purple-500/30">
            <div className="text-center mb-8">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onBack}
                className="absolute top-4 left-4 text-purple-400 hover:bg-purple-400/10 rounded-full p-2 transition-colors"
              >
                <ArrowLeft className="w-6 h-6" />
              </motion.button>

              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-20 h-20 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <Truck className="w-10 h-10 text-purple-400" />
              </motion.div>
              <h1 className="text-3xl font-bold text-white mb-2">Deliverer Login</h1>
              <p className="text-gray-300">Enter your registration number</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Registration Number
                </label>
                <input
                  type="text"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value.toUpperCase())}
                  className="w-full p-4 bg-gray-700/50 border border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400"
                  placeholder="e.g., 21BCE1234"
                  required
                />
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-sm"
                >
                  {error}
                </motion.div>
              )}

              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: isLoading ? 1 : 1.02 }}
                whileTap={{ scale: isLoading ? 1 : 0.98 }}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl transition-colors duration-300 flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Logging in...
                  </>
                ) : (
                  <>
                    <User className="w-5 h-5 mr-2" />
                    Login
                  </>
                )}
              </motion.button>
            </form>

            <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <p className="text-blue-400 text-sm text-center">
                <strong>Demo Registration Numbers:</strong><br />
                21BCE1234, 21BCE5678
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
