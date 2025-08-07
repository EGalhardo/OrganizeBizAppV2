"use client"

import type React from "react"
import { useState, useActionState, useEffect } from "react" // Import useEffect
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Mail, Lock, Eye, EyeOff, Apple, Facebook, ChromeIcon as Google } from 'lucide-react'
import { loginUser } from "@/app/actions/auth" // Import the Server Action

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(loginUser, null) // Use useActionState

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  // Handle redirection or error message display after action completes
  useEffect(() => {
    if (state) {
      if (state.success) {
        router.push("/inicio") // Redirect on successful login
      }
      // If state.success is false, the message will be displayed below the form
    }
  }, [state, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-sm space-y-6">
        <div>
          <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-gray-900">Log in</h2>
        </div>
        <form className="mt-6 space-y-5" action={formAction}> {/* Use formAction here */}
          <div className="space-y-3">
            <div>
              <Label htmlFor="email" className="sr-only">
                Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="Insira o Email"
                  className="pl-10 py-2"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="password" className="sr-only">
                Senha
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="Insira a Senha"
                  className="pr-10 pl-10 py-2"
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end">
            <div className="text-xs">
              <Link href="/reset-password" className="font-medium text-blue-600 hover:text-blue-500">
                Esqueci
              </Link>
            </div>
          </div>
          <div>
            <Button
              type="submit"
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              disabled={isPending} // Disable button while pending
            >
              {isPending ? 'Entrando...' : 'Login'} {/* Change button text while pending */}
            </Button>
          </div>
          {state && !state.success && ( // Display error message if authentication fails
            <p className="mt-2 text-center text-sm text-red-600">
              {state.message}
            </p>
          )}
        </form>
        <div className="relative flex items-center">
          <div className="flex-grow border-t border-gray-300" />
          <span className="mx-3 flex-shrink text-xs text-gray-500">ou</span>
          <div className="flex-grow border-t border-gray-300" />
        </div>
        <div className="flex justify-center space-x-3">
          <Button variant="outline" size="icon" className="rounded-full h-10 w-10 bg-transparent">
            <Apple className="h-5 w-5" />
            <span className="sr-only">Login with Apple</span>
          </Button>
          <Button variant="outline" size="icon" className="rounded-full h-10 w-10 bg-transparent">
            <Facebook className="h-5 w-5" />
            <span className="sr-only">Login with Facebook</span>
          </Button>
          <Button variant="outline" size="icon" className="rounded-full h-10 w-10 bg-transparent">
            <Google className="h-5 w-5" />
            <span className="sr-only">Login with Google</span>
          </Button>
        </div>
        <div className="text-center text-xs text-gray-600">
          Ainda não tem conta?{" "}
          <Link href="/signup" className="font-medium text-blue-600 hover:text-blue-500">
            Signin
          </Link>
        </div>
      </div>
    </div>
  )
}
