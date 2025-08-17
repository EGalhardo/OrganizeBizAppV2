"use client"

import { createClient } from "@/lib/supabase"
import type { TrabalhadorPermissao } from "@/lib/types"

export interface PermissionCheck {
  modulo: string
  acao: string
}

export class PermissionManager {
  private supabase = createClient()
  private permissoesCache: Map<string, TrabalhadorPermissao[]> = new Map()

  /**
   * Verifica se um trabalhador tem uma permissão específica
   */
  async hasPermission(trabalhadorId: string, modulo: string, acao: string): Promise<boolean> {
    try {
      const permissoes = await this.getWorkerPermissions(trabalhadorId)
      return permissoes.some(
        (perm) => perm.permissao?.modulo === modulo && perm.permissao?.acao === acao && perm.concedida,
      )
    } catch (error) {
      console.error("[PermissionManager] Error checking permission:", error)
      return false
    }
  }

  /**
   * Verifica múltiplas permissões de uma vez
   */
  async hasPermissions(trabalhadorId: string, checks: PermissionCheck[]): Promise<Record<string, boolean>> {
    try {
      const permissoes = await this.getWorkerPermissions(trabalhadorId)
      const result: Record<string, boolean> = {}

      checks.forEach((check) => {
        const key = `${check.modulo}.${check.acao}`
        result[key] = permissoes.some(
          (perm) => perm.permissao?.modulo === check.modulo && perm.permissao?.acao === check.acao && perm.concedida,
        )
      })

      return result
    } catch (error) {
      console.error("[PermissionManager] Error checking multiple permissions:", error)
      return {}
    }
  }

  /**
   * Verifica se tem pelo menos uma permissão em um módulo
   */
  async hasModuleAccess(trabalhadorId: string, modulo: string): Promise<boolean> {
    try {
      const permissoes = await this.getWorkerPermissions(trabalhadorId)
      return permissoes.some((perm) => perm.permissao?.modulo === modulo && perm.concedida)
    } catch (error) {
      console.error("[PermissionManager] Error checking module access:", error)
      return false
    }
  }

  /**
   * Obtém todas as permissões de um trabalhador
   */
  async getWorkerPermissions(trabalhadorId: string): Promise<TrabalhadorPermissao[]> {
    try {
      // Verificar cache primeiro
      if (this.permissoesCache.has(trabalhadorId)) {
        return this.permissoesCache.get(trabalhadorId)!
      }

      const { data: permissoes, error } = await this.supabase
        .from("trabalhador_permissoes")
        .select(`
          id,
          trabalhador_id,
          permissao_id,
          concedida,
          concedida_por,
          created_at,
          permissao:permissoes(
            id,
            modulo,
            acao,
            descricao
          )
        `)
        .eq("trabalhador_id", trabalhadorId)
        .eq("concedida", true)

      if (error) {
        console.error("[PermissionManager] Error loading worker permissions:", error)
        return []
      }

      const typedPermissoes = (permissoes || []) as TrabalhadorPermissao[]

      // Armazenar no cache por 5 minutos
      this.permissoesCache.set(trabalhadorId, typedPermissoes)
      setTimeout(
        () => {
          this.permissoesCache.delete(trabalhadorId)
        },
        5 * 60 * 1000,
      )

      return typedPermissoes
    } catch (error) {
      console.error("[PermissionManager] Unexpected error loading permissions:", error)
      return []
    }
  }

  /**
   * Obtém permissões agrupadas por módulo
   */
  async getWorkerPermissionsByModule(trabalhadorId: string): Promise<Record<string, string[]>> {
    try {
      const permissoes = await this.getWorkerPermissions(trabalhadorId)
      const grouped: Record<string, string[]> = {}

      permissoes.forEach((perm) => {
        if (perm.permissao && perm.concedida) {
          const modulo = perm.permissao.modulo
          const acao = perm.permissao.acao

          if (!grouped[modulo]) {
            grouped[modulo] = []
          }
          grouped[modulo].push(acao)
        }
      })

      return grouped
    } catch (error) {
      console.error("[PermissionManager] Error grouping permissions:", error)
      return {}
    }
  }

  /**
   * Limpa o cache de permissões
   */
  clearCache(trabalhadorId?: string) {
    if (trabalhadorId) {
      this.permissoesCache.delete(trabalhadorId)
    } else {
      this.permissoesCache.clear()
    }
  }

  /**
   * Verifica se o usuário atual tem permissão para uma ação
   */
  async checkCurrentUserPermission(modulo: string, acao: string): Promise<boolean> {
    try {
      const {
        data: { user },
        error: userError,
      } = await this.supabase.auth.getUser()

      if (userError || !user) {
        return false
      }

      // Buscar o trabalhador associado ao usuário atual
      const { data: trabalhador, error: trabalhadorError } = await this.supabase
        .from("trabalhadores")
        .select("id")
        .eq("user_id", user.id)
        .eq("status", "ativo")
        .single()

      if (trabalhadorError || !trabalhador) {
        return false
      }

      return await this.hasPermission(trabalhador.id, modulo, acao)
    } catch (error) {
      console.error("[PermissionManager] Error checking current user permission:", error)
      return false
    }
  }
}

// Instância singleton do gerenciador de permissões
export const permissionManager = new PermissionManager()

// Hooks e utilitários para React
export const usePermissions = () => {
  return {
    hasPermission: permissionManager.hasPermission.bind(permissionManager),
    hasPermissions: permissionManager.hasPermissions.bind(permissionManager),
    hasModuleAccess: permissionManager.hasModuleAccess.bind(permissionManager),
    getWorkerPermissions: permissionManager.getWorkerPermissions.bind(permissionManager),
    getWorkerPermissionsByModule: permissionManager.getWorkerPermissionsByModule.bind(permissionManager),
    checkCurrentUserPermission: permissionManager.checkCurrentUserPermission.bind(permissionManager),
    clearCache: permissionManager.clearCache.bind(permissionManager),
  }
}

// Constantes para módulos e ações
export const MODULES = {
  CAIXA: "caixa",
  ESTOQUE: "estoque",
  CLIENTES: "clientes",
  FORNECEDORES: "fornecedores",
  PAGAMENTOS: "pagamentos",
  TRANSFERENCIAS: "transferencias",
  RELATORIOS: "relatorios",
  METAS: "metas",
  CONFIGURACOES: "configuracoes",
  TRABALHADORES: "trabalhadores",
} as const

export const ACTIONS = {
  VISUALIZAR: "visualizar",
  CRIAR: "criar",
  EDITAR: "editar",
  EXCLUIR: "excluir",
  APROVAR: "aprovar",
  MOVIMENTAR: "movimentar",
  EXPORTAR: "exportar",
  RELATORIOS: "relatorios",
  AVANCADOS: "avancados",
  USUARIOS: "usuarios",
} as const

// Função utilitária para verificar permissões em componentes
export const checkPermission = async (modulo: string, acao: string): Promise<boolean> => {
  return await permissionManager.checkCurrentUserPermission(modulo, acao)
}
