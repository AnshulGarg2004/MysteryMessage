'use client'

import { useDebounceCallback } from 'usehooks-ts'
import { zodResolver } from '@hookform/resolvers/zod'
import axios, { AxiosError } from 'axios'
import React, { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { signUpSchema } from '@/schemas/signUpSchema'
import z from 'zod'
import { ApiResponse } from '@/types/ApiResponse'
import { toast } from 'sonner'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

const SignUpPage = () => {
  const [usernameMessage, setUsernameMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSubmitForm, setIsSubmitForm] = useState(false)
  const [username, setUsername] = useState('')

  const debouncedUsername = useDebounceCallback(setUsername, 500)
  const router = useRouter()

  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      username: '',
      email: '',
      password: ''
    }
  })

  useEffect(() => {
    const checkUsername = async () => {
      if (!username) return
      setLoading(true)
      setUsernameMessage('')

      try {
        const response = await axios.get(
          `/api/check-username-unique?username=${username}`
        )
        setUsernameMessage(response.data.message)
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse>
        setUsernameMessage(
          axiosError.response?.data.message ?? 'Error checking username'
        )
      } finally {
        setLoading(false)
      }
    }

    checkUsername()
  }, [username])

  const onSubmit = async (data: z.infer<typeof signUpSchema>) => {
    setIsSubmitForm(true)

    try {
      const response = await axios.post('/api/sign-up', data)

      if (response.data.success) {
        toast.success(response.data.message)
      }

      router.replace(`/verify/${username}`)
    } catch (error) {
      console.error('Error in signing up user: ', error)

      const axiosError = error as AxiosError<ApiResponse>
      const errorMessage =
        axiosError.response?.data.message ?? 'Error in signing up user'

      toast.error(errorMessage)
    } finally {
      setIsSubmitForm(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-950 to-gray-900 px-4">

      {isSubmitForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md">
          <div className="flex flex-col items-center gap-6">
            <div className="h-24 w-24 animate-spin rounded-full border-4 border-purple-500/20 border-t-purple-500 shadow-[0_0_50px_rgba(139,92,246,0.8)]" />
            <p className="text-2xl font-bold tracking-widest text-blue-400 animate-pulse">
              CREATING ACCOUNT...
            </p>
          </div>
        </div>
      )}

      <div className="w-full max-w-md">
        <div className="rounded-lg border border-gray-800 bg-gray-900/90 backdrop-blur-sm p-8 shadow-xl">

          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-white mb-2">
              Create Account
            </h1>
            <p className="text-gray-400">
              Join MysteryMessage in seconds
            </p>
          </div>

          <Form {...form}>
            <form
              className="space-y-6"
              onSubmit={form.handleSubmit(onSubmit)}
            >

              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-300 text-sm font-medium">
                      Username
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Pick a unique username"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e.target.value)
                          debouncedUsername(e.target.value)
                        }}
                        className="h-11 border border-gray-700 bg-gray-950 text-white placeholder:text-gray-500 focus:border-blue-500 rounded-lg"
                      />
                    </FormControl>
                    <p
                      className={`text-xs font-medium ${usernameMessage === 'Username is unique'
                        ? 'text-green-400'
                        : 'text-red-400'
                      }`}
                    >
                      {usernameMessage}
                    </p>
                    {loading && (
                      <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
                    )}
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-300 text-sm font-medium">
                      Email
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="your.email@example.com"
                        {...field}
                        className="h-11 border border-gray-700 bg-gray-950 text-white placeholder:text-gray-500 focus:border-blue-500 rounded-lg"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-300 text-sm font-medium">
                      Password
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Enter your password"
                        {...field}
                        className="h-11 border border-gray-700 bg-gray-950 text-white placeholder:text-gray-500 focus:border-blue-500 rounded-lg"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={isSubmitForm}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg disabled:opacity-50"
              >
                {isSubmitForm ? 'Signing Up...' : 'Sign Up'}
              </Button>

            </form>
          </Form>

          <div className="mt-6 text-center">
            <div className="h-[1px] w-full bg-gray-800 mb-4" />
            <p className="text-gray-400 text-sm">
              Already have an account?{' '}
              <Link
                href="/sign-in"
                className="font-semibold text-blue-500 hover:text-blue-400 transition-colors"
              >
                Sign In
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  )
}

export default SignUpPage
