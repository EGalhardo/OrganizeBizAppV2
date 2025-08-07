"use client"

import type React from "react"
import { createClient } from '@/utils/supabase/client'
import {
  Alert,
  AlertTitle,
  AlertDescription
} from "@/components/ui/alert"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Mail, Lock, Eye, EyeOff, Apple, Facebook, ChromeIcon as Google } from 'lucide-react'

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null) // Clear previous errors

    const email = (e.currentTarget.elements.namedItem('email') as HTMLInputElement).value
    const password = (e.currentTarget.elements.namedItem('password') as HTMLInputElement).value

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError("Os dados inseridos estão incorretos. Por favor, tente novamente.")
    } else {
      router.push("/inicio")
    }
    setLoading(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-sm space-y-6">
        {" "}
        {/* Adjusted max-w-md to max-w-sm and space-y-8 to space-y-6 */}
        <div>
          <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-gray-900">Log in</h2>{" "}
          {/* Adjusted text-3xl to text-2xl and mt-6 to mt-4 */}
        </div>
        <form className="mt-6 space-y-5" onSubmit={handleLogin}>
          {" "}
          {/* Adjusted mt-8 to mt-6 and space-y-6 to space-y-5 */}
          <div className="space-y-3">
            {" "}
            {/* Adjusted space-y-4 to space-y-3 */}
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
                  className="pl-10 py-2" // Added py-2 for slightly smaller height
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
                  className="pr-10 pl-10 py-2" // Added py-2 for slightly smaller height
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
          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Erro de Login</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="flex items-center justify-end">
            <div className="text-xs">
              {" "}
              {/* Adjusted text-sm to text-xs */}
              <Link href="/reset-password" className="font-medium text-blue-600 hover:text-blue-500">
                Esqueci
              </Link>
            </div>
          </div>
          <div>
            <Button
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              {loading ? 'A Entrar...' : 'Login'}
            </Button>
          </div>
        </form>
        <div className="relative flex items-center">
          <div className="flex-grow border-t border-gray-300" />
          <span className="mx-3 flex-shrink text-xs text-gray-500">ou</span>{" "}
          {/* Adjusted mx-4 to mx-3 and text-sm to text-xs */}
          <div className="flex-grow border-t border-gray-300" />
        </div>
        <div className="flex justify-center space-x-3">
          {" "}
          {/* Adjusted space-x-4 to space-x-3 */}
          <Button variant="outline" size="icon" className="rounded-full h-10 w-10 bg-transparent">
            {" "}
            {/* Adjusted h-12 w-12 to h-10 w-10 */}
            <Apple className="h-5 w-5" /> {/* Adjusted h-6 w-6 to h-5 w-5 */}
            <span className="sr-only">Login with Apple</span>
          </Button>
          <Button variant="outline" size="icon" className="rounded-full h-10 w-10 bg-transparent">
            {" "}
            {/* Adjusted h-12 w-12 to h-10 w-10 */}
            <Facebook className="h-5 w-5" /> {/* Adjusted h-6 w-6 to h-5 w-5 */}
            <span className="sr-only">Login with Facebook</span>
          </Button>
          <Button variant="outline" size="icon" className="rounded-full h-10 w-10 bg-transparent">
            {" "}
            {/* Adjusted h-12 w-12 to h-10 w-10 */}
            <Google className="h-5 w-5" /> {/* Adjusted h-6 w-6 to h-5 w-5 */}
            <span className="sr-only">Login with Google</span>
          </Button>
        </div>
        <div className="text-center text-xs text-gray-600">
          {" "}
          {/* Adjusted text-sm to text-xs */}
          Ainda não tem conta?{" "}
          <Link href="/signup" className="font-medium text-blue-600 hover:text-blue-500">
            Signin
          </Link>
        </div>
      </div>
    </div>
  )
}
