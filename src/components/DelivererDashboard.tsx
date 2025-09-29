'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { ArrowLeft, Package, MapPin, Clock, User, CheckCircle, XCircle, Globe, LogOut, Truck, Star, Phone } from 'lucide-react'

interface Order {
  id: string
  product_details: string
  delivery_location: string
  customer_details: {
    name: string
    contact: string
  }
  status: string
  created_at: string
  estimated_value?: number
}

interface DelivererDashboardProps {
  deliverer: {
    id: string
    registration_number: string
    name: string
    contact: string
    location: string
    is_verified: boolean
    is_active: boolean
  }
  onBack: () => void
}

export default function DelivererDashboard({ deliverer, onBack }: DelivererDashboardProps) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedLocation, setSelectedLocation] = useState<string>('all')
  const [myOrders, setMyOrders] = useState<Order[]>([])

  const locations = ['all', 'Academic Block 1', 'Academic Block 2', 'Boys Block', 'Girls Block']

  useEffect(() => {
    fetchAllOrders()
    fetchMyOrders()
    const interval = setInterval(() => {
      fetchAllOrders()
      fetchMyOrders()
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchAllOrders = async () => {
    try {
      // Mock data - in production, this would call an API
      const mockOrders: Order[] = [
        {
          id: '1',
          product_details: '2 Coffee from Starbucks, 1 Sandwich',
          delivery_location: 'Academic Block 1',
          customer_details: {
            name: 'Customer A',
            contact: '9876543214'
          },
          status: 'pending',
          created_at: new Date(Date.now() - 1800000).toISOString(),
          estimated_value: 250
        },
        {
          id: '2',
          product_details: '1 Pizza from Domino\'s',
          delivery_location: 'Boys Block',
          customer_details: {
            name: 'Customer B',
            contact: '9876543215'
          },
          status: 'pending',
          created_at: new Date(Date.now() - 900000).toISOString(),
          estimated_value: 300
        },
        {
          id: '3',
          product_details: '3 Burgers from McDonald\'s',
          delivery_location: 'Girls Block',
          customer_details: {
            name: 'Customer C',
            contact: '9876543216'
          },
          status: 'pending',
          created_at: new Date(Date.now() - 600000).toISOString(),
          estimated_value: 400
        }
      ]
      setOrders(mockOrders)
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMyOrders = async () => {
    try {
      // Mock data for orders accepted by this deliverer
      const mockMyOrders: Order[] = [
        {
          id: '4',
          product_details: '1 Coffee from Cafe Coffee Day',
          delivery_location: 'Academic Block 2',
          customer_details: {
            name: 'Customer D',
            contact: '9876543217'
          },
          status: 'in_transit',
          created_at: new Date(Date.now() - 3600000).toISOString(),
          estimated_value: 150
        }
      ]
      setMyOrders(mockMyOrders)
    } catch (error) {
      console.error('Error fetching my orders:', error)
    }
  }

  const handleAcceptOrder = async (orderId: string) => {
    try {
      console.log('Accepting order:', orderId)
      // In production, this would call an API
      setOrders(prev => prev.filter(order => order.id !== orderId))
      
      // Add to my orders
      const acceptedOrder = orders.find(order => order.id === orderId)
      if (acceptedOrder) {
        setMyOrders(prev => [...prev, { ...acceptedOrder, status: 'accepted' }])
      }
    } catch (error) {
      console.error('Error accepting order:', error)
    }
  }

  const handleRejectOrder = async (orderId: string) => {
    try {
      console.log('Rejecting order:', orderId)
      // In production, this would call an API
      setOrders(prev => prev.filter(order => order.id !== orderId))
    } catch (error) {
      console.error('Error rejecting order:', error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('deliverer_authenticated')
    localStorage.removeItem('deliverer_data')
    onBack()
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

  const filteredOrders = selectedLocation === 'all' 
    ? orders 
    : orders.filter(order => order.delivery_location === selectedLocation)

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="absolute inset-0 bg-[url('/vitbg.jpeg')] bg-cover bg-center opacity-20 blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-purple-900/60 to-slate-900/80" />
      </div>

      <div className="relative z-10 min-h-screen p-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onBack}
              className="text-purple-400 hover:bg-purple-400/10 rounded-full p-2 transition-colors mr-4"
            >
              <ArrowLeft className="w-6 h-6" />
            </motion.button>
            <div>
              <h1 className="text-3xl font-bold text-white">Deliverer Dashboard</h1>
              <p className="text-gray-300">Welcome back, {deliverer?.name}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Truck className="w-6 h-6 text-purple-400" />
              <span className="text-sm text-gray-300">#{deliverer?.registration_number}</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </motion.button>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-purple-500/30"
            >
              <div className="flex items-center">
                <Package className="w-8 h-8 text-purple-400 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-white">{orders.length}</p>
                  <p className="text-gray-300 text-sm">Available Orders</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-green-500/30"
            >
              <div className="flex items-center">
                <CheckCircle className="w-8 h-8 text-green-400 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-white">{myOrders.length}</p>
                  <p className="text-gray-300 text-sm">My Orders</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-yellow-500/30"
            >
              <div className="flex items-center">
                <Star className="w-8 h-8 text-yellow-400 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-white">4.8</p>
                  <p className="text-gray-300 text-sm">Rating</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Location Filter */}
        <div className="max-w-6xl mx-auto mb-6">
          <div className="flex items-center space-x-2 mb-4">
            <Globe className="w-5 h-5 text-purple-400" />
            <span className="text-white font-medium">Filter by Location:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {locations.map((loc) => (
              <motion.button
                key={loc}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedLocation(loc)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  selectedLocation === loc
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {loc === 'all' ? 'All Locations' : loc}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Available Orders */}
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-semibold text-white mb-6">
            Available Orders {selectedLocation !== 'all' && `- ${selectedLocation}`}
          </h2>
          
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No orders available</p>
              <p className="text-gray-500 text-sm">Check back later for new orders</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOrders.map((order, index) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-purple-500/30"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <Package className="w-6 h-6 text-purple-400 mr-2" />
                      <span className="text-sm text-gray-400">Order #{order.id}</span>
                    </div>
                    <div className="flex items-center text-gray-400 text-sm">
                      <Clock className="w-4 h-4 mr-1" />
                      {formatTime(order.created_at)}
                    </div>
                  </div>

                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-white mb-2">{order.product_details}</h3>
                    <div className="flex items-center text-cyan-400 text-sm mb-2">
                      <MapPin className="w-4 h-4 mr-1" />
                      {order.delivery_location}
                    </div>
                    <div className="flex items-center text-gray-300 text-sm">
                      <User className="w-4 h-4 mr-1" />
                      {order.customer_details.name}
                    </div>
                    <div className="flex items-center text-gray-300 text-sm">
                      <Phone className="w-4 h-4 mr-1" />
                      {order.customer_details.contact}
                    </div>
                    {order.estimated_value && (
                      <div className="mt-2 p-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                        <p className="text-yellow-400 text-sm">
                          <strong>Estimated Value:</strong> ₹{order.estimated_value}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAcceptOrder(order.id)}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Accept
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleRejectOrder(order.id)}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* My Orders Section */}
        {myOrders.length > 0 && (
          <div className="max-w-6xl mx-auto mt-12">
            <h2 className="text-2xl font-semibold text-white mb-6">My Active Orders</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myOrders.map((order, index) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-green-500/30"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <CheckCircle className="w-6 h-6 text-green-400 mr-2" />
                      <span className="text-sm text-gray-400">Order #{order.id}</span>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs ${
                      order.status === 'in_transit' ? 'bg-yellow-500/20 text-yellow-400' :
                      order.status === 'accepted' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {order.status.replace('_', ' ').toUpperCase()}
                    </div>
                  </div>

                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-white mb-2">{order.product_details}</h3>
                    <div className="flex items-center text-cyan-400 text-sm mb-2">
                      <MapPin className="w-4 h-4 mr-1" />
                      {order.delivery_location}
                    </div>
                    <div className="flex items-center text-gray-300 text-sm">
                      <User className="w-4 h-4 mr-1" />
                      {order.customer_details.name}
                    </div>
                    <div className="flex items-center text-gray-300 text-sm">
                      <Phone className="w-4 h-4 mr-1" />
                      {order.customer_details.contact}
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Contact Customer
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}