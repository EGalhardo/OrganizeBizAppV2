"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Mail } from "lucide-react"
import { resetPassword } from "@/lib/auth-actions"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"

export default function ResetPasswordPage() {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true)
    try {
      await resetPassword(formData)
    } catch (error) {
      toast({
        title: "Erro ao enviar email",
        description: error instanceof Error ? error.message : "Ocorreu um erro inesperado",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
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
        <form className="mt-6 space-y-5" action={handleSubmit}>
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
                  className="pl-10 text-sm"
                />
              </div>
            </div>
          </div>
          <div>
            <Button
              type="submit"
              disabled={isLoading}
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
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
