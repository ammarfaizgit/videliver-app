'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { UserCheck, Eye, Shield, Clock, CheckCircle, XCircle, Users, Package, LogOut, Ban } from 'lucide-react'

interface PendingDeliverer {
  id: string
  registration_number: string
  name: string
  contact: string
  location: string
  id_card_image_url: string
  is_verified: boolean
  created_at: string
}

interface ActiveDeliverer {
  id: string
  registration_number: string
  name: string
  contact: string
  location: string
  is_verified: boolean
  is_active: boolean
  total_deliveries: number
  rating: number
  joined_date: string
  last_active: string
}

interface ActiveOrder {
  id: string
  product_details: string
  delivery_location: string
  customer_details: {
    name: string
    contact: string
  }
  deliverer_details: {
    name: string
    contact: string
    registration_number: string
  }
  status: string
  created_at: string
  accepted_at: string
}

interface AdminDashboardProps {
  onLogout: () => void
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'pending' | 'active' | 'orders'>('pending')
  const [pendingDeliverers, setPendingDeliverers] = useState<PendingDeliverer[]>([])
  const [activeDeliverers, setActiveDeliverers] = useState<ActiveDeliverer[]>([])
  const [activeOrders, setActiveOrders] = useState<ActiveOrder[]>([])
  const [selectedDeliverer, setSelectedDeliverer] = useState<PendingDeliverer | null>(null)
  const [showImageModal, setShowImageModal] = useState(false)

  useEffect(() => {
    fetchAllData()
    const interval = setInterval(fetchAllData, 10000) // Refresh every 10 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchAllData = async () => {
    try {
      // Fetch pending deliverers
      const pendingResponse = await fetch('/api/admin/deliverers')
      if (pendingResponse.ok) {
        const pendingData = await pendingResponse.json()
        setPendingDeliverers(pendingData.deliverers || [])
      }

      // Fetch active deliverers
      const activeResponse = await fetch('/api/admin/active-deliverers')
      if (activeResponse.ok) {
        const activeData = await activeResponse.json()
        setActiveDeliverers(activeData.deliverers || [])
      }

      // Fetch active orders
      const ordersResponse = await fetch('/api/admin/active-orders')
      if (ordersResponse.ok) {
        const ordersData = await ordersResponse.json()
        setActiveOrders(ordersData.orders || [])
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    }
  }

  const handleApprove = async (delivererId: string) => {
    try {
      const response = await fetch('/api/admin/deliverers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'approve',
          delivererId: delivererId
        })
      })

      if (response.ok) {
        // Remove from pending and add to active
        const approvedDeliverer = pendingDeliverers.find(d => d.id === delivererId)
        if (approvedDeliverer) {
          setPendingDeliverers(prev => prev.filter(d => d.id !== delivererId))
          const newActiveDeliverer: ActiveDeliverer = {
            ...approvedDeliverer,
            is_verified: true,
            is_active: true,
            total_deliveries: 0,
            rating: 0,
            joined_date: new Date().toISOString(),
            last_active: new Date().toISOString()
          }
          setActiveDeliverers(prev => [...prev, newActiveDeliverer])
        }
      } else {
        console.error('Failed to approve deliverer')
      }
    } catch (error) {
      console.error('Error approving deliverer:', error)
    }
  }

  const handleReject = async (delivererId: string) => {
    try {
      const response = await fetch('/api/admin/deliverers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'reject',
          delivererId: delivererId
        })
      })

      if (response.ok) {
        setPendingDeliverers(prev => prev.filter(d => d.id !== delivererId))
      } else {
        console.error('Failed to reject deliverer')
      }
    } catch (error) {
      console.error('Error rejecting deliverer:', error)
    }
  }

  const handleRemoveDeliverer = async (delivererId: string) => {
    try {
      const response = await fetch('/api/admin/deliverers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'remove',
          delivererId: delivererId
        })
      })

      if (response.ok) {
        setActiveDeliverers(prev => prev.filter(d => d.id !== delivererId))
      } else {
        console.error('Failed to remove deliverer')
      }
    } catch (error) {
      console.error('Error removing deliverer:', error)
    }
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return date.toLocaleDateString()
  }

  const tabs = [
    { id: 'pending', label: 'Pending Approvals', count: pendingDeliverers.length, icon: Clock },
    { id: 'active', label: 'Active Deliverers', count: activeDeliverers.length, icon: Users },
    { id: 'orders', label: 'Active Orders', count: activeOrders.length, icon: Package }
  ]

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-red-900 to-slate-900">
        <div className="absolute inset-0 bg-[url('/vitbg.jpeg')] bg-cover bg-center opacity-20 blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-red-900/60 to-slate-900/80" />
      </div>

      <div className="relative z-10 min-h-screen p-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center">
            <div>
              <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
              <p className="text-gray-300">Manage deliverers and monitor orders</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Shield className="w-6 h-6 text-red-400" />
              <span className="text-sm text-gray-300">Admin Panel</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </motion.button>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {tabs.map((tab, index) => (
              <motion.div
                key={tab.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-red-500/30 cursor-pointer hover:border-red-400/60 transition-all"
                onClick={() => setActiveTab(tab.id as 'pending' | 'active' | 'orders')}
              >
                <div className="flex items-center">
                  <tab.icon className="w-8 h-8 text-red-400 mr-3" />
                  <div>
                    <p className="text-2xl font-bold text-white">{tab.count}</p>
                    <p className="text-gray-300 text-sm">{tab.label}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-6xl mx-auto mb-6">
          <div className="flex space-x-1 bg-gray-800/50 p-1 rounded-lg">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'pending' | 'active' | 'orders')}
                className={`flex-1 px-4 py-2 rounded-md transition-colors flex items-center justify-center ${
                  activeTab === tab.id
                    ? 'bg-red-600 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-gray-700'
                }`}
              >
                <tab.icon className="w-4 h-4 mr-2" />
                {tab.label}
                {tab.count > 0 && (
                  <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'pending' && (
              <motion.div
                key="pending"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {pendingDeliverers.map((deliverer, index) => (
                  <motion.div
                    key={deliverer.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-red-500/30"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <UserCheck className="w-6 h-6 text-red-400 mr-2" />
                        <span className="text-sm text-gray-400">#{deliverer.registration_number}</span>
                      </div>
                      <div className="flex items-center text-gray-400 text-sm">
                        <Clock className="w-4 h-4 mr-1" />
                        {formatTime(deliverer.created_at)}
                      </div>
                    </div>

                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-white mb-2">{deliverer.name}</h3>
                      <p className="text-gray-300 text-sm mb-2">Contact: {deliverer.contact}</p>
                      <p className="text-cyan-400 text-sm">Location: {deliverer.location}</p>
                    </div>

                    <div className="mb-4">
                      <div className="relative">
                        <img
                          src={deliverer.id_card_image_url}
                          alt="ID Card"
                          className="w-full h-32 object-cover rounded-lg bg-gray-700"
                        />
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            setSelectedDeliverer(deliverer)
                            setShowImageModal(true)
                          }}
                          className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity rounded-lg"
                        >
                          <Eye className="w-8 h-8 text-white" />
                        </motion.button>
                      </div>
                      <p className="text-xs text-gray-400 mt-2">Click to view full image</p>
                    </div>

                    <div className="flex space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleApprove(deliverer.id)}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleReject(deliverer.id)}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {activeTab === 'active' && (
              <motion.div
                key="active"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {activeDeliverers.map((deliverer, index) => (
                  <motion.div
                    key={deliverer.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-green-500/30"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <Users className="w-6 h-6 text-green-400 mr-2" />
                        <span className="text-sm text-gray-400">#{deliverer.registration_number}</span>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs ${
                        deliverer.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {deliverer.is_active ? 'Active' : 'Inactive'}
                      </div>
                    </div>

                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-white mb-2">{deliverer.name}</h3>
                      <p className="text-gray-300 text-sm mb-2">Contact: {deliverer.contact}</p>
                      <p className="text-cyan-400 text-sm mb-2">Location: {deliverer.location}</p>
                      <p className="text-gray-400 text-xs">Last active: {formatTime(deliverer.last_active)}</p>
                    </div>

                    <div className="mb-4 grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-white">{deliverer.total_deliveries}</p>
                        <p className="text-gray-400 text-xs">Deliveries</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-white">{deliverer.rating}</p>
                        <p className="text-gray-400 text-xs">Rating</p>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleRemoveDeliverer(deliverer.id)}
                      className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <Ban className="w-4 h-4 mr-2" />
                      Remove Deliverer
                    </motion.button>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {activeTab === 'orders' && (
              <motion.div
                key="orders"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {activeOrders.map((order, index) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-blue-500/30"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <Package className="w-6 h-6 text-blue-400 mr-2" />
                        <span className="text-sm text-gray-400">Order #{order.id}</span>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm ${
                        order.status === 'in_transit' ? 'bg-yellow-500/20 text-yellow-400' :
                        order.status === 'confirmed' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-green-500/20 text-green-400'
                      }`}>
                        {order.status.replace('_', ' ').toUpperCase()}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-lg font-semibold text-white mb-3">Order Details</h4>
                        <p className="text-gray-300 mb-2">{order.product_details}</p>
                        <p className="text-cyan-400 text-sm">Delivery to: {order.delivery_location}</p>
                        <p className="text-gray-400 text-sm mt-2">Created: {formatTime(order.created_at)}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h5 className="text-md font-semibold text-white mb-2">Customer</h5>
                          <p className="text-gray-300 text-sm">{order.customer_details.name}</p>
                          <p className="text-gray-400 text-sm">{order.customer_details.contact}</p>
                        </div>
                        <div>
                          <h5 className="text-md font-semibold text-white mb-2">Deliverer</h5>
                          <p className="text-gray-300 text-sm">{order.deliverer_details.name}</p>
                          <p className="text-gray-400 text-sm">{order.deliverer_details.contact}</p>
                          <p className="text-cyan-400 text-xs">#{order.deliverer_details.registration_number}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Image Modal */}
      {showImageModal && selectedDeliverer && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.9 }}
            className="bg-white/10 backdrop-blur-md rounded-2xl border border-red-500/30 max-w-2xl w-full"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-white">
                  ID Card - {selectedDeliverer.name}
                </h3>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowImageModal(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <XCircle className="w-6 h-6" />
                </motion.button>
              </div>
              
              <div className="mb-4">
                <img
                  src={selectedDeliverer.id_card_image_url}
                  alt="ID Card"
                  className="w-full h-auto rounded-lg"
                />
              </div>
              
              <div className="flex space-x-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    handleApprove(selectedDeliverer.id)
                    setShowImageModal(false)
                  }}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    handleReject(selectedDeliverer.id)
                    setShowImageModal(false)
                  }}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
