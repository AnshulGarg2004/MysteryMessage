'use client'

import { zodResolver } from '@hookform/resolvers/zod';
import { useParams, useRouter } from 'next/navigation'
import React, { useState } from 'react'

import { schemaValidation } from '@/schemas/verifySchema'
import { useForm } from 'react-hook-form';
import z from 'zod';
import axios, { AxiosError } from 'axios';
import { toast } from 'sonner';
import { ApiResponse } from '@/types/ApiResponse';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const VerifyAccount = () => {
    const router = useRouter();
    const params = useParams<{ username: string }>();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<z.infer<typeof schemaValidation>>({
        resolver: zodResolver(schemaValidation),
        defaultValues: {
            code: ''
        }
    })

    const onSubmit = async (data: z.infer<typeof schemaValidation>) => {
        if (!params.username) {
            toast.error("Invalid username in URL");
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await axios.post<ApiResponse>('/api/verify-code', {
                username: params.username,
                code: data.code
            });

            toast.success(response.data.message);
            router.replace('/sign-in');
        } catch (error) {
            const axiosError = error as AxiosError<ApiResponse>
            const errorMessage = axiosError.response?.data.message ?? 'Error verifying account';
            toast.error(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-950 to-gray-900 px-4">
            <div className="w-full max-w-md rounded-lg border border-gray-800 bg-gray-900/90 backdrop-blur-sm p-8 shadow-xl">
                {/* HEADER */}
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Verify Account
                    </h1>
                    <p className="text-gray-400">
                        Enter the 6-digit code sent to your email
                    </p>
                </div>

                {/* FORM */}
                <Form {...form}>
                    <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
                        <FormField
                            control={form.control}
                            name="code"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-gray-300 text-sm font-medium">
                                        Verification Code
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="Enter 6-digit code"
                                            {...field}
                                            className="h-11 border border-gray-700 bg-gray-950 text-white placeholder:text-gray-500 focus:border-blue-500 rounded-lg"
                                            disabled={isSubmitting}
                                            maxLength={6}
                                        />
                                    </FormControl>
                                    <FormMessage className="text-red-400" />
                                </FormItem>
                            )}
                        />

                        {/* BUTTON */}
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg disabled:opacity-50"
                        >
                            {isSubmitting ? 'Verifying...' : 'Verify Account'}
                        </Button>
                    </form>
                </Form>
            </div>
        </div>
    )
}

export default VerifyAccount;
