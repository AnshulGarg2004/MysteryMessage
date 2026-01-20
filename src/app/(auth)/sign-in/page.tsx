'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { signInSchema } from '@/schemas/signInSchema'
import z from 'zod'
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
import { signIn } from 'next-auth/react'

const SignInPage = () => {
  const [isSubmitForm, setIsSubmitForm] = useState(false)
  const router = useRouter()

  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      identifier: '',
      password: ''
    }
  })

  const onSubmit = async (data: z.infer<typeof signInSchema>) => {
    try {
      setIsSubmitForm(true)

      const response = await signIn('credentials', {
        redirect: false,
        identifier: data.identifier,
        password: data.password
      })

      if (response?.error) {
        if (response.error === 'CredentialsSignIn') {
          toast.error('Incorrect username or password 😒')
        } else {
          toast.error('Login failed ☹️')
        }
        setIsSubmitForm(false)
        return
      }

      if (response?.url) {
        router.replace('/dashboard')
      }
    } catch (error) {
      console.error('Sign in error:', error)
      toast.error('Something went wrong')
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
              SIGNING IN...
            </p>
          </div>
        </div>
      )}

      <div className="w-full max-w-md">
        <div className="rounded-lg border border-gray-800 bg-gray-900/90 backdrop-blur-sm p-8 shadow-xl">

          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-white mb-2">
              Welcome Back
            </h1>
            <p className="text-gray-400">
              Sign in to continue to MysteryMessage
            </p>
          </div>

          <Form {...form}>
            <form
              className="space-y-6"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <FormField
                control={form.control}
                name="identifier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-300 text-sm font-medium">
                      Email or Username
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
                {isSubmitForm ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>
          </Form>

          <div className="mt-6 text-center">
            <div className="h-[1px] w-full bg-gray-800 mb-4" />
            <p className="text-gray-400 text-sm">
              Don't have an account?{' '}
              <Link
                href="/sign-up"
                className="font-semibold text-blue-500 hover:text-blue-400 transition-colors"
              >
                Sign Up
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  )
}

export default SignInPage
