"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Shield,
  User,
  DollarSign,
  Package,
  Users,
  Truck,
  CreditCard,
  ArrowRightLeft,
  BarChart3,
  Target,
  Settings,
} from "lucide-react"
import { createClient } from "@/lib/supabase"
import { toast } from "sonner"
import type { Trabalhador } from "@/lib/types"

interface TrabalhadorPermissionsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  trabalhador: Trabalhador
  onSuccess: () => void
}

interface ModuloPermissoes {
  modulo: string
  nome: string
  descricao: string
  icon: React.ReactNode
  color: string
  acoes: {
    acao: string
    nome: string
    descricao: string
    nivel: "baixo" | "medio" | "alto"
  }[]
}

const modulosPermissoes: ModuloPermissoes[] = [
  {
    modulo: "caixa",
    nome: "Gestão de Caixa",
    descricao: "Controle de entradas e saídas financeiras",
    icon: <DollarSign className="w-5 h-5" />,
    color: "bg-green-100 text-green-800 border-green-200",
    acoes: [
      { acao: "visualizar", nome: "Visualizar", descricao: "Ver transações de caixa", nivel: "baixo" },
      { acao: "criar", nome: "Criar", descricao: "Adicionar novas transações", nivel: "medio" },
      { acao: "editar", nome: "Editar", descricao: "Modificar transações existentes", nivel: "medio" },
      { acao: "excluir", nome: "Excluir", descricao: "Remover transações", nivel: "alto" },
      { acao: "relatorios", nome: "Relatórios", descricao: "Gerar relatórios financeiros", nivel: "medio" },
    ],
  },
  {
    modulo: "estoque",
    nome: "Gestão de Estoque",
    descricao: "Controle de produtos e inventário",
    icon: <Package className="w-5 h-5" />,
    color: "bg-blue-100 text-blue-800 border-blue-200",
    acoes: [
      { acao: "visualizar", nome: "Visualizar", descricao: "Ver produtos em estoque", nivel: "baixo" },
      { acao: "criar", nome: "Criar", descricao: "Adicionar novos produtos", nivel: "medio" },
      { acao: "editar", nome: "Editar", descricao: "Modificar informações de produtos", nivel: "medio" },
      { acao: "excluir", nome: "Excluir", descricao: "Remover produtos", nivel: "alto" },
      { acao: "movimentar", nome: "Movimentar", descricao: "Registrar entradas/saídas", nivel: "medio" },
    ],
  },
  {
    modulo: "clientes",
    nome: "Gestão de Clientes",
    descricao: "Cadastro e relacionamento com clientes",
    icon: <Users className="w-5 h-5" />,
    color: "bg-purple-100 text-purple-800 border-purple-200",
    acoes: [
      { acao: "visualizar", nome: "Visualizar", descricao: "Ver dados dos clientes", nivel: "baixo" },
      { acao: "criar", nome: "Criar", descricao: "Cadastrar novos clientes", nivel: "medio" },
      { acao: "editar", nome: "Editar", descricao: "Atualizar dados dos clientes", nivel: "medio" },
      { acao: "excluir", nome: "Excluir", descricao: "Remover clientes", nivel: "alto" },
    ],
  },
  {
    modulo: "fornecedores",
    nome: "Gestão de Fornecedores",
    descricao: "Cadastro e relacionamento com fornecedores",
    icon: <Truck className="w-5 h-5" />,
    color: "bg-orange-100 text-orange-800 border-orange-200",
    acoes: [
      { acao: "visualizar", nome: "Visualizar", descricao: "Ver dados dos fornecedores", nivel: "baixo" },
      { acao: "criar", nome: "Criar", descricao: "Cadastrar novos fornecedores", nivel: "medio" },
      { acao: "editar", nome: "Editar", descricao: "Atualizar dados dos fornecedores", nivel: "medio" },
      { acao: "excluir", nome: "Excluir", descricao: "Remover fornecedores", nivel: "alto" },
    ],
  },
  {
    modulo: "pagamentos",
    nome: "Gestão de Pagamentos",
    descricao: "Controle de contas a pagar e receber",
    icon: <CreditCard className="w-5 h-5" />,
    color: "bg-red-100 text-red-800 border-red-200",
    acoes: [
      { acao: "visualizar", nome: "Visualizar", descricao: "Ver pagamentos e recebimentos", nivel: "baixo" },
      { acao: "criar", nome: "Criar", descricao: "Registrar novos pagamentos", nivel: "medio" },
      { acao: "editar", nome: "Editar", descricao: "Modificar pagamentos", nivel: "medio" },
      { acao: "excluir", nome: "Excluir", descricao: "Cancelar pagamentos", nivel: "alto" },
      { acao: "aprovar", nome: "Aprovar", descricao: "Aprovar pagamentos", nivel: "alto" },
    ],
  },
  {
    modulo: "transferencias",
    nome: "Transferências",
    descricao: "Movimentações entre contas",
    icon: <ArrowRightLeft className="w-5 h-5" />,
    color: "bg-indigo-100 text-indigo-800 border-indigo-200",
    acoes: [
      { acao: "visualizar", nome: "Visualizar", descricao: "Ver transferências", nivel: "baixo" },
      { acao: "criar", nome: "Criar", descricao: "Realizar transferências", nivel: "alto" },
      { acao: "aprovar", nome: "Aprovar", descricao: "Aprovar transferências", nivel: "alto" },
    ],
  },
  {
    modulo: "relatorios",
    nome: "Relatórios",
    descricao: "Análises e relatórios do sistema",
    icon: <BarChart3 className="w-5 h-5" />,
    color: "bg-teal-100 text-teal-800 border-teal-200",
    acoes: [
      { acao: "visualizar", nome: "Visualizar", descricao: "Ver relatórios básicos", nivel: "baixo" },
      { acao: "avancados", nome: "Avançados", descricao: "Acessar relatórios avançados", nivel: "medio" },
      { acao: "exportar", nome: "Exportar", descricao: "Exportar relatórios", nivel: "medio" },
    ],
  },
  {
    modulo: "metas",
    nome: "Metas e Objetivos",
    descricao: "Definição e acompanhamento de metas",
    icon: <Target className="w-5 h-5" />,
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    acoes: [
      { acao: "visualizar", nome: "Visualizar", descricao: "Ver metas definidas", nivel: "baixo" },
      { acao: "criar", nome: "Criar", descricao: "Definir novas metas", nivel: "medio" },
      { acao: "editar", nome: "Editar", descricao: "Modificar metas", nivel: "medio" },
      { acao: "excluir", nome: "Excluir", descricao: "Remover metas", nivel: "alto" },
    ],
  },
  {
    modulo: "configuracoes",
    nome: "Configurações",
    descricao: "Configurações do sistema",
    icon: <Settings className="w-5 h-5" />,
    color: "bg-gray-100 text-gray-800 border-gray-200",
    acoes: [
      { acao: "visualizar", nome: "Visualizar", descricao: "Ver configurações", nivel: "baixo" },
      { acao: "editar", nome: "Editar", descricao: "Modificar configurações", nivel: "alto" },
      { acao: "usuarios", nome: "Usuários", descricao: "Gerenciar usuários", nivel: "alto" },
    ],
  },
]

export function TrabalhadorPermissionsDialog({
  open,
  onOpenChange,
  trabalhador,
  onSuccess,
}: TrabalhadorPermissionsDialogProps) {
  const [permissoesAtuais, setPermissoesAtuais] = useState<Record<string, string[]>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [loadingPermissoes, setLoadingPermissoes] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    if (open && trabalhador) {
      loadPermissoes()
    }
  }, [open, trabalhador])

  const loadPermissoes = async () => {
    try {
      setLoadingPermissoes(true)
      console.log("[v0] Loading permissions for trabalhador:", trabalhador.id)

      const { data: permissoes, error } = await supabase
        .from("trabalhador_permissoes")
        .select(`
          permissao_id,
          concedida,
          permissao:permissoes(modulo, acao)
        `)
        .eq("trabalhador_id", trabalhador.id)
        .eq("concedida", true)

      if (error) {
        console.error("[v0] Error loading permissions:", error)
        toast.error("Erro ao carregar permissões")
        return
      }

      console.log("[v0] Loaded permissions:", permissoes)

      const permissoesMap: Record<string, string[]> = {}
      permissoes?.forEach((perm: any) => {
        if (perm.permissao) {
          const modulo = perm.permissao.modulo
          const acao = perm.permissao.acao
          if (!permissoesMap[modulo]) {
            permissoesMap[modulo] = []
          }
          permissoesMap[modulo].push(acao)
        }
      })

      setPermissoesAtuais(permissoesMap)
    } catch (error) {
      console.error("[v0] Unexpected error loading permissions:", error)
      toast.error("Erro inesperado ao carregar permissões")
    } finally {
      setLoadingPermissoes(false)
    }
  }

  const handlePermissionChange = (modulo: string, acao: string, concedida: boolean) => {
    setPermissoesAtuais((prev) => {
      const newPermissoes = { ...prev }
      if (!newPermissoes[modulo]) {
        newPermissoes[modulo] = []
      }

      if (concedida) {
        if (!newPermissoes[modulo].includes(acao)) {
          newPermissoes[modulo].push(acao)
        }
      } else {
        newPermissoes[modulo] = newPermissoes[modulo].filter((a) => a !== acao)
        if (newPermissoes[modulo].length === 0) {
          delete newPermissoes[modulo]
        }
      }

      return newPermissoes
    })
  }

  const handleSave = async () => {
    setIsLoading(true)

    try {
      console.log("[v0] Saving permissions:", permissoesAtuais)

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        toast.error("Erro ao obter usuário atual")
        return
      }

      // Primeiro, buscar todas as permissões disponíveis
      const { data: todasPermissoes, error: permissoesError } = await supabase.from("permissoes").select("*")

      if (permissoesError) {
        console.error("[v0] Error loading all permissions:", permissoesError)
        toast.error("Erro ao carregar permissões do sistema")
        return
      }

      // Remover todas as permissões atuais do trabalhador
      const { error: deleteError } = await supabase
        .from("trabalhador_permissoes")
        .delete()
        .eq("trabalhador_id", trabalhador.id)

      if (deleteError) {
        console.error("[v0] Error deleting current permissions:", deleteError)
        toast.error("Erro ao remover permissões atuais")
        return
      }

      // Inserir as novas permissões
      const novasPermissoes: any[] = []
      Object.entries(permissoesAtuais).forEach(([modulo, acoes]) => {
        acoes.forEach((acao) => {
          const permissao = todasPermissoes?.find((p) => p.modulo === modulo && p.acao === acao)
          if (permissao) {
            novasPermissoes.push({
              trabalhador_id: trabalhador.id,
              permissao_id: permissao.id,
              concedida: true,
              concedida_por: user.id,
            })
          }
        })
      })

      if (novasPermissoes.length > 0) {
        const { error: insertError } = await supabase.from("trabalhador_permissoes").insert(novasPermissoes)

        if (insertError) {
          console.error("[v0] Error inserting new permissions:", insertError)
          toast.error("Erro ao salvar novas permissões")
          return
        }
      }

      toast.success("Permissões atualizadas com sucesso!")
      onSuccess()
      onOpenChange(false)
    } catch (error) {
      console.error("[v0] Unexpected error saving permissions:", error)
      toast.error("Erro inesperado ao salvar permissões")
    } finally {
      setIsLoading(false)
    }
  }

  const getNivelColor = (nivel: string) => {
    switch (nivel) {
      case "baixo":
        return "bg-green-100 text-green-800"
      case "medio":
        return "bg-yellow-100 text-yellow-800"
      case "alto":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getTotalPermissoes = () => {
    return Object.values(permissoesAtuais).reduce((total, acoes) => total + acoes.length, 0)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[800px] p-0 overflow-hidden border-0 shadow-2xl max-h-[90vh]">
        <div className="flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-100 to-white rounded-2xl flex items-center justify-center shadow-lg">
                  <Shield className="w-7 h-7 text-indigo-700" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">Gerenciar Permissões</h2>
                  <p className="text-white/90 text-sm">Configure o acesso de {trabalhador.nome}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 mt-4">
                <Badge className="bg-white/20 text-white border-white/30">
                  <User className="w-3 h-3 mr-1" />
                  {trabalhador.funcao?.nome || "Sem função"}
                </Badge>
                <Badge className="bg-white/20 text-white border-white/30">
                  <Shield className="w-3 h-3 mr-1" />
                  {getTotalPermissoes()} permissões ativas
                </Badge>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto bg-white p-6">
            {loadingPermissoes ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                <span className="ml-3 text-gray-600">Carregando permissões...</span>
              </div>
            ) : (
              <div className="space-y-6">
                {modulosPermissoes.map((modulo) => (
                  <Card key={modulo.modulo} className="border-2 hover:shadow-md transition-shadow">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${modulo.color}`}>{modulo.icon}</div>
                          <div>
                            <CardTitle className="text-lg">{modulo.nome}</CardTitle>
                            <CardDescription>{modulo.descricao}</CardDescription>
                          </div>
                        </div>
                        <Badge className={modulo.color}>{permissoesAtuais[modulo.modulo]?.length || 0} ativas</Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {modulo.acoes.map((acao) => {
                          const isActive = permissoesAtuais[modulo.modulo]?.includes(acao.acao) || false

                          return (
                            <div
                              key={acao.acao}
                              className="flex items-center justify-between p-3 rounded-lg border bg-gray-50/50 hover:bg-gray-50 transition-colors"
                            >
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <Label className="font-medium text-sm">{acao.nome}</Label>
                                  <Badge className={`text-xs ${getNivelColor(acao.nivel)}`}>{acao.nivel}</Badge>
                                </div>
                                <p className="text-xs text-gray-600">{acao.descricao}</p>
                              </div>
                              <Switch
                                checked={isActive}
                                onCheckedChange={(checked) => handlePermissionChange(modulo.modulo, acao.acao, checked)}
                                disabled={isLoading}
                              />
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 bg-gray-50/50 border-t border-gray-100">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
                className="flex-1 h-12 border-2 border-gray-200 hover:bg-gray-100 rounded-xl font-semibold transition-all duration-200 bg-transparent"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                disabled={isLoading || loadingPermissoes}
                className="flex-1 h-12 bg-gradient-to-r from-indigo-600 to-indigo-800 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
              >
                {isLoading ? "Salvando..." : "Salvar Permissões"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
