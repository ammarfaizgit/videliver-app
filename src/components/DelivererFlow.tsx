'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useRef } from 'react'
import { ArrowLeft, Truck, User, Phone, MapPin, Upload, FileImage, CheckCircle, LayoutDashboard } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import DelivererDashboard from './DelivererDashboard'

const delivererSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  registrationNumber: z.string().min(6, 'Registration number must be at least 6 characters'),
  contact: z.string().min(10, 'Contact must be at least 10 digits'),
  location: z.enum(['Academic Block 1', 'Academic Block 2', 'Boys Block', 'Girls Block']),
})

type DelivererFormData = z.infer<typeof delivererSchema>

interface DelivererFlowProps {
  onBack: () => void
  onLogin?: () => void
}

const locations = [
  'Academic Block 1',
  'Academic Block 2',
  'Boys Block',
  'Girls Block'
]

export default function DelivererFlow({ onBack, onLogin }: DelivererFlowProps) {
  const [currentStep, setCurrentStep] = useState<'form' | 'confirmation' | 'dashboard'>('form')
  const [idCardFile, setIdCardFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [userLocation, setUserLocation] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset
  } = useForm<DelivererFormData>({
    resolver: zodResolver(delivererSchema)
  })

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    setError('') // Clear any previous errors
    
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file (JPG, PNG, etc.)')
        return
      }
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB')
        return
      }
      setIdCardFile(file)
    }
  }

  const onSubmit = async (data: DelivererFormData) => {
    if (!idCardFile) {
      setError('Please upload your ID card image')
      return
    }

    try {
      setIsUploading(true)
      setError('')
      
      // Create form data for file upload
      const formData = new FormData()
      formData.append('name', data.name)
      formData.append('registrationNumber', data.registrationNumber)
      formData.append('contact', data.contact)
      formData.append('location', data.location)
      formData.append('idCardFile', idCardFile)
      
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        body: formData
      })
      
      const result = await response.json()
      
      if (result.success) {
        setUserLocation(data.location)
        setCurrentStep('confirmation')
      } else {
        setError(result.error || 'Registration failed. Please try again.')
      }
    } catch (error) {
      console.error('Error registering deliverer:', error)
      setError('Registration failed. Please check your connection and try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleNewRegistration = () => {
    setCurrentStep('form')
    setIdCardFile(null)
    reset()
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleGoToDashboard = () => {
    setCurrentStep('dashboard')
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
              className="text-purple-400 mr-4 p-2 hover:bg-purple-400/10 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </motion.button>
            <h1 className="text-4xl font-bold text-white">Become a Deliverer</h1>
          </motion.div>

          {currentStep === 'dashboard' ? (
            <DelivererDashboard 
              deliverer={{
                id: 'temp',
                registration_number: watch('registrationNumber'),
                name: watch('name'),
                contact: watch('contact'),
                location: watch('location'),
                is_verified: true,
                is_active: true
              }}
              onBack={() => setCurrentStep('confirmation')} 
            />
          ) : (
            <AnimatePresence mode="wait">
              {/* Registration Form Step */}
              {currentStep === 'form' && (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-purple-500/30"
              >
                <div className="text-center mb-8">
                  <Truck className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-white mb-2">Deliverer Registration</h2>
                  <p className="text-gray-300">Join our community of deliverers and start earning</p>
                </div>

                {/* Login Option */}
                {onLogin && (
                  <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                    <p className="text-blue-400 text-sm text-center mb-3">
                      Already registered? Login with your registration number
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={onLogin}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <User className="w-4 h-4 mr-2" />
                      Login as Deliverer
                    </motion.button>
                  </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <User className="w-4 h-4 inline mr-2" />
                      Your Name
                    </label>
                    <input
                      {...register('name')}
                      className="w-full p-4 bg-gray-700/50 border border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 transition-all"
                      placeholder="Enter your full name"
                    />
                    {errors.name && (
                      <p className="text-red-400 text-sm mt-1">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <FileImage className="w-4 h-4 inline mr-2" />
                      Registration Number
                    </label>
                    <input
                      {...register('registrationNumber')}
                      className="w-full p-4 bg-gray-700/50 border border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 transition-all"
                      placeholder="e.g., 21BCE0000"
                    />
                    {errors.registrationNumber && (
                      <p className="text-red-400 text-sm mt-1">{errors.registrationNumber.message}</p>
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
                      className="w-full p-4 bg-gray-700/50 border border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 transition-all"
                      placeholder="Your phone number"
                    />
                    {errors.contact && (
                      <p className="text-red-400 text-sm mt-1">{errors.contact.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <MapPin className="w-4 h-4 inline mr-2" />
                      Your Current Location
                    </label>
                    <select
                      {...register('location')}
                      className="w-full p-4 bg-gray-700/50 border border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white transition-all"
                    >
                      <option value="">Select your location</option>
                      {locations.map((location) => (
                        <option key={location} value={location} className="bg-gray-700">
                          {location}
                        </option>
                      ))}
                    </select>
                    {errors.location && (
                      <p className="text-red-400 text-sm mt-1">{errors.location.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <Upload className="w-4 h-4 inline mr-2" />
                      Photo of ID Card
                    </label>
                    <div className="relative">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full p-6 border-2 border-dashed border-gray-600 rounded-xl hover:border-purple-500 transition-colors text-center"
                      >
                        {idCardFile ? (
                          <div className="text-green-400">
                            <CheckCircle className="w-8 h-8 mx-auto mb-2" />
                            <p className="text-sm">{idCardFile.name}</p>
                          </div>
                        ) : (
                          <div className="text-gray-400">
                            <Upload className="w-8 h-8 mx-auto mb-2" />
                            <p className="text-sm">Click to upload ID card image</p>
                            <p className="text-xs text-gray-500 mt-1">Max 5MB, JPG/PNG only</p>
                          </div>
                        )}
                      </motion.button>
                    </div>
                  </div>

                  {/* Error Display */}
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
                    disabled={isUploading}
                    whileHover={{ scale: isUploading ? 1 : 1.02 }}
                    whileTap={{ scale: isUploading ? 1 : 0.98 }}
                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl transition-colors duration-300"
                  >
                    {isUploading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Registering...
                      </div>
                    ) : (
                      'Start Delivering'
                    )}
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
                  <Truck className="w-10 h-10 text-green-400" />
                </motion.div>

                <h2 className="text-3xl font-bold text-white mb-4">Registration Successful!</h2>
                <p className="text-gray-300 mb-6">
                  You&apos;re now registered as a deliverer. You&apos;ll receive notifications when orders are placed in your area.
                </p>
                <p className="text-sm text-gray-400 mb-8">
                  Your registration is being verified. You&apos;ll be able to start accepting orders once verified.
                </p>

                <div className="space-y-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleGoToDashboard}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 px-6 rounded-xl transition-colors duration-300 flex items-center justify-center"
                  >
                    <LayoutDashboard className="w-5 h-5 mr-2" />
                    Go to Dashboard
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleNewRegistration}
                    className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-4 px-6 rounded-xl transition-colors duration-300"
                  >
                    Register Another Account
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
          )}
        </div>
      </div>
    </div>
  )
}
