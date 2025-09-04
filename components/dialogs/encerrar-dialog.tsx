"use client"

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import type React from "react"

interface EncerrarDialogProps {
  children?: React.ReactNode
  open: boolean
  onOpenChange?: (open: boolean) => void
}

export function EncerrarDialog({ children, open, onOpenChange = () => {} }: EncerrarDialogProps) {
  const router = useRouter()

  const handleEncerrar = () => {
    console.log("[v0] Botão Encerrar clicado - iniciando processo de fechamento")

    onOpenChange(false)
    console.log("[v0] Diálogo fechado - estado definido como false")

    setTimeout(() => {
      console.log("[v0] Navegando para página inicial")
      router.push("/")
    }, 300) // Increased delay to ensure complete cleanup
  }

  const handleCancelar = () => {
    console.log("[v0] Botão Cancelar clicado - fechando diálogo")
    onOpenChange(false)
    console.log("[v0] Diálogo cancelado e fechado corretamente")
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {children && <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>}
      <AlertDialogContent className="sm:max-w-md p-6 rounded-lg shadow-lg">
        <AlertDialogHeader className="text-center space-y-4">
          <AlertDialogTitle className="text-2xl font-bold text-gray-900 dark:text-gray-100">Encerrar</AlertDialogTitle>
          <AlertDialogDescription className="text-gray-600 dark:text-gray-400 text-base">
            Tem a certeza que pretende encerrar a sua sessão?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex flex-col sm:flex-row justify-center gap-3 mt-6">
          <Button
            variant="outline"
            onClick={handleCancelar}
            className="w-full sm:w-auto px-6 py-3 rounded-md text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 bg-transparent"
          >
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={handleEncerrar}
            className="w-full sm:w-auto px-6 py-3 rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors duration-200"
          >
            Encerrar
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
