'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import MessageCard from '@/components/MessageCard'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Messages } from '@/model/User.model'
import { acceptMessageSchema } from '@/schemas/acceptMessageSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import axios from 'axios'
import { Loader2, RefreshCcw, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { ApiResponse } from '@/types/ApiResponse'
import { User } from 'next-auth'

const Dashboard = () => {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [messages, setMessages] = useState<Messages[]>([])
  const [profileUrl, setProfileUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSwitching, setIsSwitching] = useState(false)
  const [mounted, setMounted] = useState(false) // <-- Important

  // Track client mount
  useEffect(() => {
    setMounted(true)
  }, [])

  const form = useForm({
    resolver: zodResolver(acceptMessageSchema),
    defaultValues: { acceptMessage: false },
  })
  const { watch, setValue } = form
  const acceptMessage = watch('acceptMessage')

  const fetchMessages = useCallback(async (refresh = false) => {
    setIsLoading(true)
    try {
      const res = await axios.get('/api/get-messages');
      console.log("RES: ",res);
      
      setMessages(res.data.messages || [])
      if (refresh) toast.success('Messages refreshed')
    } catch {
      toast.error('Failed to fetch messages')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchAcceptMessage = useCallback(async () => {
    try {
      const res = await axios.get('/api/accept-message');
      console.log("Fetched msg: ", res);
      
      setValue('acceptMessage', res.data.isAcceptingMessage)
    } catch {
      toast.error('Failed to fetch message settings')
    }
  }, [setValue])

  useEffect(() => {
    if (!session?.user) return
    fetchMessages()
    fetchAcceptMessage()
    if (typeof window !== 'undefined') {
      const username = (session.user as User).username;
      console.log("Seting profileurl: ", username);
      
      setProfileUrl(`${window.location.origin}/u/${username}`);
      console.log("Profile url: ", profileUrl);
      
    }
  }, [session, fetchMessages, fetchAcceptMessage])

  const handleSwitchMessage = async () => {
    setIsSwitching(true)
    try {
      await axios.post<ApiResponse>('/api/accept-message', {
        acceptMessage: !acceptMessage,
      })
      setValue('acceptMessage', !acceptMessage)
      toast.success(!acceptMessage ? 'Now accepting messages' : 'Messages disabled')
    } catch {
      toast.error('Failed to update settings')
    } finally {
      setIsSwitching(false)
    }
  }

  const handleDeleteMessage = (messageId: string) => {
    setMessages(prev => prev.filter(msg => msg._id.toString() !== messageId))
  }

  // Show loader if session is loading or component is not mounted
  if (!mounted || status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-900 via-black to-purple-900">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-400 drop-shadow-[0_0_15px_rgba(59,130,246,0.8)]" />
          <p className="text-lg font-semibold text-blue-400 animate-pulse">Loading Dashboard...</p>
        </div>
      </div>
    )
  }

  // Access Denied
  if (!session?.user) {
    console.log("Session: ", session);
    
    return (
      <div className="relative flex min-h-screen items-center justify-center px-4 bg-gradient-to-br from-gray-900 via-black to-purple-900 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-float" style={{animationDelay: '2s'}} />
        </div>
        <div className="text-center space-y-8 z-10 animate-slide-up">
          <div className="space-y-4">
            <h1 className="text-5xl font-extrabold gradient-text-blue">🔒 Access Denied</h1>
            <p className="text-xl text-gray-300">Please log in to access your dashboard</p>
          </div>
          <Button
            onClick={() => router.push('/sign-in')}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold px-10 py-6 text-lg rounded-xl shadow-[0_0_40px_rgba(59,130,246,0.5)] hover:shadow-[0_0_60px_rgba(59,130,246,0.8)] transition-all border-none"
          >
            Go to Login →
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-b from-gray-950 to-gray-900 px-6 py-10 text-white animate-fade-in">

      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-8 animate-slide-up">
          
          <h1 className="text-3xl font-bold text-white mb-2">Welcome back, {session.user.username}!</h1>
          <p className="text-gray-400">Manage your messages and settings</p>

          {/* Profile Link */}
          <div className="mt-6 space-y-3 animate-slide-up" style={{animationDelay: '0.1s'}}>
            <p className="text-sm font-semibold text-gray-300">Your Anonymous Message Link</p>
            <div className="flex gap-3">
              <input
                value={profileUrl}
                disabled
                className="flex-1 rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 text-gray-300 font-mono text-sm"
              />
              <Button
                onClick={() => {
                  navigator.clipboard.writeText(profileUrl)
                  toast.success('Link copied to clipboard!')
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 border-none transition-all duration-200 hover:shadow-lg"
              >
                <Copy className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Switch */}
          <div className="mt-6 flex items-center justify-between p-4 bg-gray-950/50 rounded-lg border border-gray-800 animate-slide-up" style={{animationDelay: '0.2s'}}>
            <div className="flex items-center gap-4">
              <Switch
                checked={acceptMessage}
                onCheckedChange={handleSwitchMessage}
                disabled={isSwitching}
                className="data-[state=checked]:bg-blue-600"
              />
              <span className="text-base font-semibold text-gray-200">
                Accept Messages: <span className={acceptMessage ? 'text-blue-400' : 'text-gray-500'}>{acceptMessage ? 'ON' : 'OFF'}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Refresh */}
        <div className="flex justify-between items-center animate-slide-up" style={{animationDelay: '0.3s'}}>
          <h2 className="text-2xl font-bold text-white">Messages</h2>
          <Button
            variant="outline"
            onClick={() => fetchMessages(true)}
            className="border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white transition-all duration-200"
          >
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <RefreshCcw className="h-5 w-5" />}
            <span className="ml-2">Refresh</span>
          </Button>
        </div>

        <Separator className="bg-gray-800" />

        {/* Messages */}
        <div className="grid gap-4">
          {messages.length > 0 ? (
            messages.map((message) => (
              <MessageCard key={message._id.toString()} message={message} onDeleteMessage={handleDeleteMessage} />
            ))
          ) : (
            <div className="text-center py-16">
              <div className="text-5xl mb-3">📭</div>
              <p className="text-xl font-semibold text-gray-400">No messages yet</p>
              <p className="text-gray-500 mt-2">Share your link to start receiving anonymous messages</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard