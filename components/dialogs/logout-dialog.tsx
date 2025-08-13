"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import type React from "react"

interface LogoutDialogProps {
  children?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  isOpen?: boolean
  onClose?: () => void
  onConfirm?: () => void
}

export function LogoutDialog({
  children,
  open,
  onOpenChange = () => {},
  isOpen,
  onClose,
  onConfirm,
}: LogoutDialogProps) {
  const { toast } = useToast()
  const router = useRouter()

  const isDialogOpen = isOpen !== undefined ? isOpen : open
  const handleOpenChange = (newOpen: boolean) => {
    if (onClose && !newOpen) {
      onClose()
    }
    onOpenChange(newOpen)
  }

  const handleLogout = async () => {
    try {
      if (onConfirm) {
        onConfirm()
        return
      }

      toast({
        title: "Saindo...",
        description: "Encerrando sua sessão. Por favor, aguarde.",
      })

      // Simulate logout process (e.g., API call, clearing session)
      await new Promise((resolve) => setTimeout(resolve, 1500)) // Simulate network delay

      toast({
        title: "Sessão Encerrada",
        description: "Você foi desconectado com sucesso.",
        variant: "success",
      })

      handleOpenChange(false)

      setTimeout(() => {
        router.push("/")
      }, 100)
    } catch (error) {
      console.error("Erro durante logout:", error)
      toast({
        title: "Erro",
        description: "Ocorreu um erro durante o logout. Tente novamente.",
        variant: "destructive",
      })
      handleOpenChange(false)
    }
  }

  const handleCancel = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    // Reativar todos os elementos que possuam ações
    const disabledElements = document.querySelectorAll("[disabled]")
    disabledElements.forEach((element) => {
      if (element instanceof HTMLElement) {
        element.removeAttribute("disabled")
      }
    })

    // Reativar elementos com aria-disabled
    const ariaDisabledElements = document.querySelectorAll('[aria-disabled="true"]')
    ariaDisabledElements.forEach((element) => {
      if (element instanceof HTMLElement) {
        element.setAttribute("aria-disabled", "false")
      }
    })

    // Forçar fechamento do diálogo
    handleOpenChange(false)

    if (onClose) {
      onClose()
    }
  }

  return (
    <AlertDialog open={isDialogOpen} onOpenChange={handleOpenChange}>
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
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            className="w-full sm:w-auto px-6 py-3 rounded-md text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 bg-transparent"
          >
            Cancelar
          </Button>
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
