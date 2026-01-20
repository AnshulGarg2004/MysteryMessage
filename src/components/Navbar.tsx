'use client'

import { User } from "next-auth"
import { signOut, useSession } from "next-auth/react"
import Link from "next/link"
import { Button } from "./ui/button"

const Navbar = () => {
  const { data: session } = useSession()
  const user: User = session?.user as User

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-blue-500/20 bg-gray-950/98 backdrop-blur-xl shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-bold tracking-tight text-white transition-all duration-300 hover:text-blue-400 group"
        >
          Mystery<span className="text-blue-500 group-hover:text-blue-400 transition-colors">Message</span>
        </Link>

        {/* Right Section */}
        {session ? (
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button
                variant="ghost"
                className="text-gray-300 hover:text-white hover:bg-blue-500/10 transition-all duration-200"
              >
                Dashboard
              </Button>
            </Link>
            
            <span className="hidden sm:block text-sm text-gray-400">
              Welcome,&nbsp;
              <span className="font-semibold text-blue-400">
                {user.username || user.email}
              </span>
            </span>

            <Button
              onClick={() => signOut()}
              variant="outline"
              className="border-blue-500/30 bg-transparent text-gray-300 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/50 transition-all duration-200"
            >
              Log Out
            </Button>
          </div>
        ) : (
          <Link href="/sign-in">
            <Button
              className="bg-blue-600 text-white hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Log In
            </Button>
          </Link>
        )}
      </div>
    </nav>
  )
}

export default Navbar
