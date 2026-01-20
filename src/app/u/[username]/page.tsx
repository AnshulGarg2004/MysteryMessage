'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Lightbulb, Send, Copy, Check } from 'lucide-react'
import Navbar from '@/components/Navbar'

const SendMessagePage = () => {
  const params = useParams()
  const username = params?.username as string

  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isCheckingAcceptance, setIsCheckingAcceptance] = useState(true)
  const [acceptsMessages, setAcceptsMessages] = useState(false)
  const [suggestedMessages, setSuggestedMessages] = useState<string[]>([])
  const [isSuggestLoading, setIsSuggestLoading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  console.log("Username got from params: ", username);
  if (!username) {
    return (
      <main className="min-h-screen flex items-center justify-center text-white bg-gradient-to-b from-gray-950 to-gray-900 px-4">
        <div className="text-center">
          <p className="text-2xl font-bold mb-2">Invalid User</p>
          <p className="text-gray-400">The user you're looking for doesn't exist</p>
        </div>
      </main>
    )
  }

  // Check if user accepts messages (public by username)
  useEffect(() => {
    const checkAcceptance = async () => {
      try {
        const response = await fetch(`/api/accept-message?username=${username}`)
        if (response.ok) {
          const data = await response.json()
          setAcceptsMessages(data.isAcceptingMessages ?? false);
        }
      } catch (error) {
        console.error('Error checking message acceptance:', error)
      } finally {
        setIsCheckingAcceptance(false)
      }
    }

    if (username) {
      checkAcceptance()
    }
  }, [username])

  // Fetch suggested messages (streamed)
  const fetchSuggestedMessages = useCallback(async () => {
    setIsSuggestLoading(true)
    abortControllerRef.current = new AbortController()

    try {
      const response = await fetch('/api/suggest-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [] }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) throw new Error('Failed to fetch suggestions')

      const reader = response.body?.getReader()
      if (!reader) return

      let fullText = ''
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        fullText += chunk
      }

      const messages = fullText
        .split('||')
        .map((msg) => msg.trim())
        .filter((msg) => msg.length > 0)

      setSuggestedMessages(messages)
    } catch (error: any) {
      if (error?.name !== 'AbortError') {
        console.error('Error fetching suggestions:', error)
        toast.error('Failed to load suggestions')
      }
    } finally {
      setIsSuggestLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSuggestedMessages()
  }, [fetchSuggestedMessages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!acceptsMessages) {
      toast.error('This user is not accepting messages right now')
      return
    }

    if (!message.trim()) {
      toast.error('Please enter a message')
      return
    }

    if (message.length < 10) {
      toast.error('Message must be at least 10 characters')
      return
    }

    if (message.length > 300) {
      toast.error('Message must not exceed 300 characters')
      return
    }

    setIsLoading(true)

    try {
      console.log("The message from the user is : ", message);
      const response = await fetch('/api/send-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, content: message }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Message sent successfully!')
        setMessage('')
      } else {
        toast.error(data.message || 'Failed to send message')
      }
    } catch (error) {
      console.error('Error sending message:', error)
      toast.error('Error sending message')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUseSuggestion = (suggestion: string) => {
    setMessage(suggestion)
  }

  const handleCopySuggestion = (suggestion: string, index: number) => {
    navigator.clipboard.writeText(suggestion)
    setCopiedId(`msg-${index}`)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopiedId(null), 2000)
  }

  if (isCheckingAcceptance) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 flex items-center justify-center px-4 text-white">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-700 border-t-blue-500"></div>
          <p className="mt-4 text-gray-300">Loading...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-gradient-to-b from-gray-950 to-gray-900 text-white px-4 py-10 animate-fade-in">
      <div className="w-full mb-6">
        <Navbar />
      </div>
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3 animate-slide-up">
          <h1 className="text-4xl md:text-5xl font-bold text-white">
            Message @{username}
          </h1>
          <p className="text-gray-400 text-lg">
            Send an anonymous message
          </p>
        </div>

        {/* Status Indicator */}
        <div className="flex justify-center animate-slide-up" style={{animationDelay: '0.1s'}}>
          <div className={`px-6 py-3 rounded-lg text-sm font-semibold transition-all ${
            acceptsMessages
              ? 'bg-green-500/10 border border-green-500/30 text-green-400'
              : 'bg-red-500/10 border border-red-500/30 text-red-400'
          }`}>
            {acceptsMessages ? '✓ Accepting messages' : '✗ Not accepting messages'}
          </div>
        </div>

        {/* Message Form */}
        <Card className="bg-gray-900/50 border border-gray-800 animate-slide-up" style={{animationDelay: '0.2s'}}>
          <CardHeader>
            <CardTitle className="text-white">Your Message</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSendMessage} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="message" className="text-gray-300">
                  Message ({message.length}/300)
                </Label>
                <textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write something thoughtful, kind, or interesting..."
                  disabled={!acceptsMessages || isLoading}
                  className="w-full px-4 py-3 bg-gray-950 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  rows={5}
                />
                <p className="text-xs text-gray-500">
                  Minimum 10 characters, maximum 300 characters
                </p>
              </div>

              <Button
                type="submit"
                disabled={!acceptsMessages || isLoading || !message.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Send className="h-4 w-4" />
                {isLoading ? 'Sending...' : 'Send Message'}
              </Button>

              {!acceptsMessages && (
                <p className="text-center text-red-400 text-sm">
                  This user is currently not accepting messages
                </p>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Suggested Messages */}
        <div className="space-y-4 animate-slide-up" style={{animationDelay: '0.3s'}}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              <h2 className="text-xl font-bold text-white">Suggested Messages</h2>
            </div>
            <Button
              onClick={fetchSuggestedMessages}
              disabled={isSuggestLoading}
              size="sm"
              className="bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 transition-all"
            >
              {isSuggestLoading ? 'Loading...' : 'Refresh'}
            </Button>
          </div>

          {isSuggestLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-700 border-t-blue-500"></div>
              <p className="mt-4 text-gray-300">Generating suggestions...</p>
            </div>
          ) : suggestedMessages.length > 0 ? (
            <div className="grid gap-3">
              {suggestedMessages.map((suggestion, index) => (
                <Card
                  key={index}
                  className="bg-gray-900/50 border border-gray-800 hover:border-gray-700 transition-all cursor-pointer group"
                >
                  <CardContent className="p-4">
                    <p className="text-gray-300 mb-3 group-hover:text-gray-100 transition-colors">
                      {suggestion}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleUseSuggestion(suggestion)}
                        disabled={!acceptsMessages}
                        size="sm"
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white border-none transition-all disabled:opacity-50"
                      >
                        Use This
                      </Button>
                      <Button
                        onClick={() => handleCopySuggestion(suggestion, index)}
                        size="sm"
                        className="bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 px-3 transition-all"
                      >
                        {copiedId === `msg-${index}` ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="bg-gray-900/50 border border-gray-800">
              <CardContent className="p-4 text-center text-gray-400">
                No suggestions available. Try refreshing!
              </CardContent>
            </Card>
          )}
        </div>

        {/* Divider */}
        <Separator className="bg-gray-800" />

        {/* Info Footer */}
        <div className="text-center space-y-2 animate-slide-up" style={{animationDelay: '0.4s'}}>
          <p className="text-gray-400 text-sm">
            Your message will be sent anonymously
          </p>
          <p className="text-gray-500 text-xs">
            Be respectful and kind in your messages
          </p>
        </div>
      </div>
    </main>
  )
}

export default SendMessagePage
