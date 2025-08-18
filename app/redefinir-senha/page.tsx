"use client"

import type React from "react"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Mail } from "lucide-react"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { PublicRoute } from "@/components/auth-guard"

function RedefinirSenhaContent() {
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email) {
      toast.error("Por favor, insira seu email")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password/confirm`,
      })

      if (error) {
        toast.error("Erro ao enviar email: " + error.message)
      } else {
        setIsSubmitted(true)
        toast.success("Email de redefinição enviado com sucesso!")
      }
    } catch (error) {
      toast.error("Erro inesperado. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full max-w-sm space-y-6 text-center">
          <div>
            <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-gray-900">Email Enviado!</h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Verifique sua caixa de entrada e clique no link para redefinir sua senha.
            </p>
          </div>
          <div className="text-center text-sm text-gray-600">
            <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
              Voltar para o Login
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-sm space-y-6">
        <div>
          <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-gray-900">Redefinir Senha</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Insira seu email para receber um link de redefinição de senha.
          </p>
        </div>
        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-4">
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
                  className="pl-10 text-sm border-[#E5E7EB]"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>
          <div>
            <Button
              type="submit"
              disabled={isLoading || !email}
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Enviando..." : "Enviar Link de Redefinição"}
            </Button>
          </div>
        </form>
        <div className="text-center text-sm text-gray-600">
          <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
            Voltar para o Login
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function RedefinirSenhaPage() {
  return (
    <PublicRoute>
      <RedefinirSenhaContent />
    </PublicRoute>
  )
}
