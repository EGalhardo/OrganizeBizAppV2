"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { signOut } from "@/lib/auth-actions"
import type React from "react"

interface LogoutDialogProps {
  children?: React.ReactNode
  open: boolean
  onOpenChange?: (open: boolean) => void
}

export function LogoutDialog({ children, open, onOpenChange = () => {} }: LogoutDialogProps) {
  const { toast } = useToast()

  const handleLogout = async () => {
    toast({
      title: "Saindo...",
      description: "Encerrando sua sessão. Por favor, aguarde.",
    })

    try {
      await signOut()
    } catch (error) {
      toast({
        title: "Erro ao fazer logout",
        description: error instanceof Error ? error.message : "Ocorreu um erro inesperado",
        variant: "destructive",
      })
    }

    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {children && <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>}
      <AlertDialogContent className="sm:max-w-md p-6 rounded-lg shadow-lg">
        <AlertDialogHeader className="text-center space-y-4">
          <AlertDialogTitle className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Tem certeza de que deseja fazer logout?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-gray-600 dark:text-gray-400 text-base">
            Sua sessão será encerrada e você precisará fazer login novamente para acessar sua conta.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex flex-col sm:flex-row justify-center gap-3 mt-6">
          <AlertDialogCancel asChild>
            <Button
              variant="outline"
              className="w-full sm:w-auto px-6 py-3 rounded-md text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 bg-transparent"
            >
              Cancelar
            </Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              variant="destructive"
              onClick={handleLogout}
              className="w-full sm:w-auto px-6 py-3 rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors duration-200"
            >
              Ok
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
