'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { ArrowLeft, MapPin, Package, User, Phone, MessageSquare } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const orderSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  contact: z.string().min(10, 'Contact must be at least 10 digits'),
  productDetails: z.string().min(10, 'Product details must be at least 10 characters'),
  additionalInfo: z.string().optional(),
})

type OrderFormData = z.infer<typeof orderSchema>

interface OrderFlowProps {
  onBack: () => void
}

const locations = [
  'Academic Block 1',
  'Academic Block 2',
  'Boys Block',
  'Girls Block'
]

export default function OrderFlow({ onBack }: OrderFlowProps) {
  const [currentStep, setCurrentStep] = useState<'location' | 'form' | 'confirmation'>('location')
  const [selectedLocation, setSelectedLocation] = useState<string>('')
  const [orderId, setOrderId] = useState<string>('')

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema)
  })

  const handleLocationSelect = (location: string) => {
    setSelectedLocation(location)
    setCurrentStep('form')
  }

  const onSubmit = async (data: OrderFormData) => {
    try {
      const orderData = {
        customerName: data.customerName,
        contact: data.contact,
        productDetails: data.productDetails,
        deliveryLocation: selectedLocation,
        additionalInfo: data.additionalInfo || ''
      }

      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      })

      const result = await response.json()

      if (result.success) {
        setOrderId(result.order.id)
        setCurrentStep('confirmation')
      } else {
        alert(result.error || 'Failed to create order. Please try again.')
      }
    } catch (error) {
      console.error('Error creating order:', error)
      alert('Failed to create order. Please try again.')
    }
  }

  const handleNewOrder = () => {
    setCurrentStep('location')
    setSelectedLocation('')
    setOrderId('')
    reset()
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="absolute inset-0 bg-[url('/vitbg.jpeg')] bg-cover bg-center opacity-20 blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-purple-900/60 to-slate-900/80" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center mb-8"
          >
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onBack}
              className="text-cyan-400 mr-4 p-2 hover:bg-cyan-400/10 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </motion.button>
            <h1 className="text-4xl font-bold text-white">Place an Order</h1>
          </motion.div>

          <AnimatePresence mode="wait">
            {/* Location Selection Step */}
            {currentStep === 'location' && (
              <motion.div
                key="location"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-cyan-500/30"
              >
                <div className="text-center mb-8">
                  <MapPin className="w-16 h-16 text-cyan-400 mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-white mb-2">Select Delivery Location</h2>
                  <p className="text-gray-300">Choose where you want your order delivered</p>
                </div>

                <div className="space-y-4">
                  {locations.map((location, index) => (
                    <motion.button
                      key={location}
                      whileHover={{ scale: 1.02, x: 10 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleLocationSelect(location)}
                      className="w-full p-6 bg-gray-700/50 hover:bg-cyan-900/50 rounded-2xl text-left transition-all duration-300 border border-gray-600 hover:border-cyan-500/50"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="flex items-center">
                        <MapPin className="w-6 h-6 text-cyan-400 mr-4" />
                        <span className="text-white text-lg font-medium">{location}</span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Order Form Step */}
            {currentStep === 'form' && (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-cyan-500/30"
              >
                <div className="text-center mb-8">
                  <Package className="w-16 h-16 text-cyan-400 mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-white mb-2">Order Details</h2>
                  <p className="text-gray-300">Delivery to: <span className="text-cyan-400 font-medium">{selectedLocation}</span></p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <User className="w-4 h-4 inline mr-2" />
                      Your Name
                    </label>
                    <input
                      {...register('customerName')}
                      className="w-full p-4 bg-gray-700/50 border border-gray-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-white placeholder-gray-400 transition-all"
                      placeholder="Enter your full name"
                    />
                    {errors.customerName && (
                      <p className="text-red-400 text-sm mt-1">{errors.customerName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <Phone className="w-4 h-4 inline mr-2" />
                      Contact Number
                    </label>
                    <input
                      {...register('contact')}
                      type="tel"
                      className="w-full p-4 bg-gray-700/50 border border-gray-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-white placeholder-gray-400 transition-all"
                      placeholder="Your phone number"
                    />
                    {errors.contact && (
                      <p className="text-red-400 text-sm mt-1">{errors.contact.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <Package className="w-4 h-4 inline mr-2" />
                      Order Details
                    </label>
                    <textarea
                      {...register('productDetails')}
                      rows={4}
                      className="w-full p-4 bg-gray-700/50 border border-gray-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-white placeholder-gray-400 transition-all resize-none"
                      placeholder="Describe what you want to order (e.g., 1 Alfredo Pasta from UnderBelly, 2 Coffee from Starbucks...)"
                    />
                    {errors.productDetails && (
                      <p className="text-red-400 text-sm mt-1">{errors.productDetails.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <MessageSquare className="w-4 h-4 inline mr-2" />
                      Additional Information (Optional)
                    </label>
                    <textarea
                      {...register('additionalInfo')}
                      rows={3}
                      className="w-full p-4 bg-gray-700/50 border border-gray-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-white placeholder-gray-400 transition-all resize-none"
                      placeholder="Any special instructions or notes..."
                    />
                  </div>

                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-4 px-6 rounded-xl transition-colors duration-300"
                  >
                    Place Order
                  </motion.button>
                </form>
              </motion.div>
            )}

            {/* Confirmation Step */}
            {currentStep === 'confirmation' && (
              <motion.div
                key="confirmation"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-green-500/30 text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <Package className="w-10 h-10 text-green-400" />
                </motion.div>

                <h2 className="text-3xl font-bold text-white mb-4">Order Placed Successfully!</h2>
                <p className="text-gray-300 mb-6">
                  Your order has been placed and deliverers in <span className="text-cyan-400 font-medium">{selectedLocation}</span> will be notified.
                </p>
                <p className="text-sm text-gray-400 mb-8">
                  Order ID: <span className="font-mono text-cyan-400">{orderId}</span>
                </p>

                <div className="space-y-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleNewOrder}
                    className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-4 px-6 rounded-xl transition-colors duration-300"
                  >
                    Place Another Order
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onBack}
                    className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-4 px-6 rounded-xl transition-colors duration-300"
                  >
                    Back to Home
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
