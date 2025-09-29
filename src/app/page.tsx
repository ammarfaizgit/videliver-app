'use client'

import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { Package, Truck, ArrowRight, Users, Clock, Shield, Settings } from 'lucide-react'
import dynamic from 'next/dynamic'
import OrderFlow from '@/components/OrderFlow'
import DelivererFlow from '@/components/DelivererFlow'
import AdminLogin from '@/components/AdminLogin'
import AdminDashboard from '@/components/AdminDashboard'
import DelivererLogin from '@/components/DelivererLogin'
import DelivererDashboard from '@/components/DelivererDashboard'
import AnimatedBackground from '@/components/AnimatedBackground'

export default function Home() {
  const [currentView, setCurrentView] = useState<'landing' | 'order' | 'deliver' | 'admin' | 'deliverer-login'>('landing')
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false)
  const [isDelivererAuthenticated, setIsDelivererAuthenticated] = useState(false)
  const [currentDeliverer, setCurrentDeliverer] = useState<{
    id: string
    registration_number: string
    name: string
    contact: string
    location: string
    is_verified: boolean
    is_active: boolean
  } | null>(null)

  useEffect(() => {
    // Check for existing admin session
    const adminAuth = localStorage.getItem('admin_authenticated')
    if (adminAuth === 'true') {
      setIsAdminAuthenticated(true)
    }

    // Check for existing deliverer session
    const delivererAuth = localStorage.getItem('deliverer_authenticated')
    const delivererData = localStorage.getItem('deliverer_data')
    if (delivererAuth === 'true' && delivererData) {
      setCurrentDeliverer(JSON.parse(delivererData))
      setIsDelivererAuthenticated(true)
    }
  }, [])

  const handleViewChange = (view: 'landing' | 'order' | 'deliver' | 'admin' | 'deliverer-login') => {
    setCurrentView(view)
  }

  const handleAdminLogin = () => {
    setIsAdminAuthenticated(true)
  }

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false)
    localStorage.removeItem('admin_authenticated')
    setCurrentView('landing')
  }

  const handleDelivererLogin = (deliverer: {
    id: string
    registration_number: string
    name: string
    contact: string
    location: string
    is_verified: boolean
    is_active: boolean
  }) => {
    setCurrentDeliverer(deliverer)
    setIsDelivererAuthenticated(true)
    // Don't change view here - let the DelivererDashboard component handle it
  }

  if (isAdminAuthenticated) {
    return <AdminDashboard onLogout={handleAdminLogout} />
  }

  if (currentView === 'admin') {
    return <AdminLogin onLogin={handleAdminLogin} />
  }

  if (isDelivererAuthenticated && currentDeliverer) {
    return <DelivererDashboard deliverer={currentDeliverer} onBack={() => {
      setIsDelivererAuthenticated(false)
      setCurrentDeliverer(null)
      setCurrentView('landing')
    }} />
  }

  if (currentView === 'deliverer-login') {
    return <DelivererLogin onLogin={handleDelivererLogin} onBack={() => handleViewChange('landing')} />
  }

  if (currentView === 'order') {
    return <OrderFlow onBack={() => handleViewChange('landing')} />
  }

  if (currentView === 'deliver') {
    return <DelivererFlow onBack={() => handleViewChange('landing')} onLogin={() => handleViewChange('deliverer-login')} />
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background */}
      <AnimatedBackground />

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <motion.h1
            className="text-6xl md:text-8xl font-bold text-white tracking-tight mb-4"
            style={{
              textShadow: '-2px -2px 0 #06b6d4, 2px -2px 0 #06b6d4, -2px 2px 0 #06b6d4, 2px 2px 0 #06b6d4'
            }}
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            ViDeliver
          </motion.h1>
          <motion.p
            className="text-xl md:text-2xl text-cyan-400 font-medium"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            We deliver, together
          </motion.p>
        </motion.header>

        {/* Main Options */}
        <motion.main
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="w-full max-w-4xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Order Card */}
            <motion.div
              whileHover={{ 
                scale: 1.05,
                y: -10,
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleViewChange('order')}
              className="group cursor-pointer"
            >
              <div className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-cyan-500/30 hover:border-cyan-400/60 transition-all duration-300 h-full">
                <motion.div
                  className="flex flex-col items-center text-center"
                  whileHover={{ y: -5 }}
                >
                  <motion.div
                    className="mb-6 p-4 rounded-full bg-cyan-500/20 group-hover:bg-cyan-500/30 transition-colors"
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Package className="text-6xl text-cyan-400" />
                  </motion.div>
                  <h2 className="text-3xl font-bold text-white mb-4 group-hover:text-cyan-300 transition-colors">
                    Place an Order
                  </h2>
                  <p className="text-gray-300 mb-6 group-hover:text-gray-200 transition-colors">
                    Get your items delivered quickly by a community member
                  </p>
                  <motion.div
                    className="flex items-center text-cyan-400 group-hover:text-cyan-300 transition-colors"
                    whileHover={{ x: 5 }}
                  >
                    <span className="mr-2">Get Started</span>
                    <ArrowRight className="w-5 h-5" />
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>

            {/* Deliver Card */}
            <motion.div
              whileHover={{ 
                scale: 1.05,
                y: -10,
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleViewChange('deliver')}
              className="group cursor-pointer"
            >
              <div className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-purple-500/30 hover:border-purple-400/60 transition-all duration-300 h-full">
                <motion.div
                  className="flex flex-col items-center text-center"
                  whileHover={{ y: -5 }}
                >
                  <motion.div
                    className="mb-6 p-4 rounded-full bg-purple-500/20 group-hover:bg-purple-500/30 transition-colors"
                    animate={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                  >
                    <Truck className="text-6xl text-purple-400" />
                  </motion.div>
                  <h2 className="text-3xl font-bold text-white mb-4 group-hover:text-purple-300 transition-colors">
                    Become a Deliverer
                  </h2>
                  <p className="text-gray-300 mb-6 group-hover:text-gray-200 transition-colors">
                    Earn by delivering items to others in the community
                  </p>
                  <motion.div
                    className="flex items-center text-purple-400 group-hover:text-purple-300 transition-colors"
                    whileHover={{ x: 5 }}
                  >
                    <span className="mr-2">Start Earning</span>
                    <ArrowRight className="w-5 h-5" />
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </motion.main>

        {/* Admin Access Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="mt-8 flex justify-center"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleViewChange('admin')}
            className="flex items-center space-x-2 px-6 py-3 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 hover:border-red-400/50 rounded-xl transition-all duration-300"
          >
            <Settings className="w-5 h-5" />
            <span>Admin Dashboard</span>
          </motion.button>
        </motion.div>

        {/* Features Section */}
        <motion.section
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="mt-16 w-full max-w-4xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              className="text-center p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10"
              whileHover={{ scale: 1.05 }}
            >
              <Users className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Community Driven</h3>
              <p className="text-gray-400 text-sm">Built by students, for students</p>
            </motion.div>
            
            <motion.div
              className="text-center p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10"
              whileHover={{ scale: 1.05 }}
            >
              <Clock className="w-12 h-12 text-purple-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Quick Delivery</h3>
              <p className="text-gray-400 text-sm">Fast and reliable service</p>
            </motion.div>
            
            <motion.div
              className="text-center p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10"
              whileHover={{ scale: 1.05 }}
            >
              <Shield className="w-12 h-12 text-green-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Secure & Safe</h3>
              <p className="text-gray-400 text-sm">Verified deliverers only</p>
            </motion.div>
          </div>
        </motion.section>
      </div>
    </div>
  )
}