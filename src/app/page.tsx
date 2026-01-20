'use client'

import React, { useRef } from 'react'
import Autoplay from 'embla-carousel-autoplay'
import Navbar from '@/components/Navbar'

import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from '@/components/ui/carousel'
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'

import { messageArray } from '@/data/messages'

const Home = () => {
    const autoplayRef = useRef(
        Autoplay({
            delay: 2500,
            stopOnInteraction: false,
        })
    ).current

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 flex flex-col items-center justify-center px-4 gap-12 text-white">
                {/* HERO */}
            <section className="text-center max-w-3xl">
                <h1 className="text-5xl md:text-6xl font-bold mb-4 text-white">
                    Dive into the Mystery World
                </h1>
                <div className="h-1 w-24 mx-auto bg-blue-600 rounded-full mb-6" />
                <p className="mt-4 text-gray-400 text-lg md:text-xl">
                    A place where your identity stays <span className="text-blue-400 font-semibold">hidden</span> and your words <span className="text-blue-400 font-semibold">speak</span>
                </p>
            </section>

            {/* CAROUSEL */}
            <div
                className="w-full max-w-2xl z-10 animate-fade-in"
                style={{animationDelay: '0.3s'}}
                onMouseEnter={() => autoplayRef?.stop()}
                onMouseLeave={() => autoplayRef?.reset()}
            >
                <Carousel
                    plugins={[autoplayRef]}
                    opts={{ loop: true }}
                >
                    <CarouselContent>
                        {messageArray.map((message, idx) => (
                            <CarouselItem
                                key={idx}
                                className="basis-full"
                            >
                                <Card className="bg-gray-900 border border-gray-800 rounded-lg hover:border-gray-700 transition-all">

                                    <CardHeader>
                                        <CardTitle className="text-lg font-bold text-white">
                                            {message.title}
                                        </CardTitle>
                                    </CardHeader>

                                    <CardContent className="space-y-3">
                                        <p className="text-gray-300 text-base leading-relaxed">
                                            {message.content}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            {message.received}
                                        </p>
                                    </CardContent>

                                </Card>
                            </CarouselItem>
                        ))}
                    </CarouselContent>

                    <CarouselPrevious className="bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white" />
                    <CarouselNext className="bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white" />
                </Carousel>
            </div>
        </main>
        </>
    )
}

export default Home
