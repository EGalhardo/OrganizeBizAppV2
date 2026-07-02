"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { usePermissions, ACTIONS } from "@/lib/permissions"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, AlertTriangle } from "lucide-react"

interface PermissionGuardProps {
  children: React.ReactNode
  modulo: string
  acao: string
  fallback?: React.ReactNode
  showAlert?: boolean
}

export function PermissionGuard({ children, modulo, acao, fallback, showAlert = true }: PermissionGuardProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { checkCurrentUserPermission } = usePermissions()

  useEffect(() => {
    const checkPermission = async () => {
      try {
        setIsLoading(true)
        const permission = await checkCurrentUserPermission(modulo, acao)
        setHasPermission(permission)
      } catch (error) {
        console.error("[PermissionGuard] Error checking permission:", error)
        setHasPermission(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkPermission()
  }, [modulo, acao, checkCurrentUserPermission])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-sm text-gray-600">Verificando permissões...</span>
      </div>
    )
  }

  if (!hasPermission) {
    if (fallback) {
      return <>{fallback}</>
    }

    if (showAlert) {
      return (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            Você não tem permissão para acessar esta funcionalidade.
            <br />
            <span className="text-sm text-red-600">
              Módulo: {modulo} | Ação: {acao}
            </span>
          </AlertDescription>
        </Alert>
      )
    }

    return null
  }

  return <>{children}</>
}

interface ModuleGuardProps {
  children: React.ReactNode
  modulo: string
  fallback?: React.ReactNode
  showAlert?: boolean
}

export function ModuleGuard({ children, modulo, fallback, showAlert = true }: ModuleGuardProps) {
  const [hasAccess, setHasAccess] = useState<boolean | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { checkCurrentUserPermission } = usePermissions()

  useEffect(() => {
    const checkAccess = async () => {
      try {
        setIsLoading(true)
        // Verificar se tem pelo menos permissão de visualizar no módulo
        const access = await checkCurrentUserPermission(modulo, ACTIONS.VISUALIZAR)
        setHasAccess(access)
      } catch (error) {
        console.error("[ModuleGuard] Error checking module access:", error)
        setHasAccess(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkAccess()
  }, [modulo, checkCurrentUserPermission])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-sm text-gray-600">Verificando acesso...</span>
      </div>
    )
  }

  if (!hasAccess) {
    if (fallback) {
      return <>{fallback}</>
    }

    if (showAlert) {
      return (
        <Alert className="border-red-200 bg-red-50">
          <Shield className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            Você não tem acesso a este módulo.
            <br />
            <span className="text-sm text-red-600">Módulo: {modulo}</span>
          </AlertDescription>
        </Alert>
      )
    }

    return null
  }

  return <>{children}</>
}

// Hook para usar em componentes
export const usePermissionCheck = (modulo: string, acao: string) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { checkCurrentUserPermission } = usePermissions()

  useEffect(() => {
    const checkPermission = async () => {
      try {
        setIsLoading(true)
        const permission = await checkCurrentUserPermission(modulo, acao)
        setHasPermission(permission)
      } catch (error) {
        console.error("[usePermissionCheck] Error:", error)
        setHasPermission(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkPermission()
  }, [modulo, acao, checkCurrentUserPermission])

  return { hasPermission, isLoading }
}
