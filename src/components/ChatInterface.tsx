'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useRef } from 'react'
import { Send, MessageCircle, DollarSign, CheckCircle, XCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface ChatMessage {
  id: string
  sender_id: string
  message: string
  message_type: 'text' | 'price_offer' | 'price_accept' | 'price_reject'
  timestamp: string
}

interface ChatInterfaceProps {
  orderId: string
  currentUserId: string
  onClose: () => void
}

export default function ChatInterface({ orderId, currentUserId, onClose }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isNegotiating, setIsNegotiating] = useState(false)
  const [proposedPrice, setProposedPrice] = useState('')
  const [agreedPrice, setAgreedPrice] = useState<number | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Subscribe to real-time messages
    const channel = supabase
      .channel(`chat-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chats',
          filter: `order_id=eq.${orderId}`
        },
        (payload) => {
          if (payload.eventType === 'UPDATE' && payload.new) {
            const updatedMessages = payload.new.messages as ChatMessage[]
            setMessages(updatedMessages)
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [orderId])

  const sendMessage = async () => {
    if (!newMessage.trim()) return

    try {
      const { error } = await supabase
        .from('chats')
        .upsert({
          order_id: orderId,
          participants: [currentUserId], // This should include both participants
          messages: [
            ...messages,
            {
              id: Date.now().toString(),
              sender_id: currentUserId,
              message: newMessage,
              message_type: 'text',
              timestamp: new Date().toISOString()
            }
          ]
        })

      if (error) throw error

      setNewMessage('')
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  const proposePrice = async () => {
    if (!proposedPrice || isNaN(Number(proposedPrice))) return

    try {
      const { error } = await supabase
        .from('chats')
        .upsert({
          order_id: orderId,
          participants: [currentUserId],
          messages: [
            ...messages,
            {
              id: Date.now().toString(),
              sender_id: currentUserId,
              message: `Proposed price: ₹${proposedPrice}`,
              message_type: 'price_offer',
              timestamp: new Date().toISOString()
            }
          ]
        })

      if (error) throw error

      setProposedPrice('')
      setIsNegotiating(false)
    } catch (error) {
      console.error('Error proposing price:', error)
    }
  }

  const handlePriceAction = async (action: 'accept' | 'reject') => {
    try {
      const { error } = await supabase
        .from('chats')
        .upsert({
          order_id: orderId,
          participants: [currentUserId],
          messages: [
            ...messages,
            {
              id: Date.now().toString(),
              sender_id: currentUserId,
              message: action === 'accept' ? 'Price accepted!' : 'Price rejected',
              message_type: action === 'accept' ? 'price_accept' : 'price_reject',
              timestamp: new Date().toISOString()
            }
          ]
        })

      if (error) throw error

      if (action === 'accept') {
        setAgreedPrice(Number(proposedPrice))
        setIsNegotiating(false)
      }
    } catch (error) {
      console.error('Error handling price action:', error)
    }
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-md rounded-3xl border border-cyan-500/30 w-full max-w-2xl h-[600px] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center">
            <MessageCircle className="w-6 h-6 text-cyan-400 mr-3" />
            <h3 className="text-xl font-semibold text-white">Order Chat</h3>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <XCircle className="w-6 h-6" />
          </motion.button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs p-4 rounded-2xl ${
                    message.sender_id === currentUserId
                      ? 'bg-cyan-600 text-white'
                      : 'bg-gray-700 text-white'
                  } ${
                    message.message_type === 'price_offer'
                      ? 'border-2 border-yellow-400'
                      : message.message_type === 'price_accept'
                      ? 'border-2 border-green-400'
                      : message.message_type === 'price_reject'
                      ? 'border-2 border-red-400'
                      : ''
                  }`}
                >
                  <p className="text-sm">{message.message}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Price Negotiation */}
        {isNegotiating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-4 border-t border-white/10"
          >
            <div className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-yellow-400" />
              <input
                type="number"
                value={proposedPrice}
                onChange={(e) => setProposedPrice(e.target.value)}
                placeholder="Enter proposed price"
                className="flex-1 p-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={proposePrice}
                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors"
              >
                Propose
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Message Input */}
        <div className="p-6 border-t border-white/10">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type your message..."
              className="flex-1 p-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={sendMessage}
              className="p-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl transition-colors"
            >
              <Send className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsNegotiating(!isNegotiating)}
              className="p-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-xl transition-colors"
            >
              <DollarSign className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}



