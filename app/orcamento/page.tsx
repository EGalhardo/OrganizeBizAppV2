"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  DollarSign,
  Calendar,
  FileText,
  Edit,
  Send,
  Download,
  Trash2,
  PlusCircle,
  Users,
  Search,
  CheckCircle,
  Clock,
  Eye,
  Filter,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useIsMobile } from "@/hooks/use-mobile"
import { Toaster } from "@/components/ui/toaster"
import { useToast } from "@/components/ui/use-toast"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Orcamento, OrcamentoStats } from "@/lib/types"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { authService } from "@/lib/database"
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
import { OrcamentoApprovalDialog } from "@/components/dialogs/orcamento-approval-dialog"
import { OrcamentoViewDialog } from "@/components/dialogs/orcamento-view-dialog"
import { OrcamentoEditDialog } from "@/components/dialogs/orcamento-edit-dialog"
import { ProtectedRoute } from "@/components/auth-guard"

export default function OrcamentoPage() {
  const isMobile = useIsMobile()
  const { toast } = useToast()
  const router = useRouter()

  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([])
  const [stats, setStats] = useState<OrcamentoStats>({
    totalOrcamentos: 0,
    valorTotal: 0,
    orcamentosAprovados: 0,
    orcamentosPendentes: 0,
    orcamentosRejeitados: 0,
    taxaConversao: 0,
    valorMedioOrcamento: 0,
    crescimentoMensal: 0,
  })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("todos")
  const [sortBy, setSortBy] = useState<string>("created_at")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  const [selectedOrcamento, setSelectedOrcamento] = useState<Orcamento | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    loadOrcamentos()
  }, [])

  const loadOrcamentos = async () => {
    try {
      setLoading(true)
      console.log("[v0] Loading orçamentos...")

      const user = await authService.getCurrentUser()
      if (!user) {
        console.log("[v0] No authenticated user found")
        toast({
          title: "Erro de Autenticação",
          description: "Você precisa estar logado para ver os orçamentos.",
          variant: "destructive",
        })
        return
      }

      console.log("[v0] User authenticated:", user.id)

      // Buscar orçamentos com itens
      const { data: orcamentosData, error: orcamentosError } = await supabase
        .from("orcamentos")
        .select(`
          *,
          orcamento_itens (*)
        `)
        .eq("user_id", user.id)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })

      if (orcamentosError) {
        console.error("[v0] Error loading orçamentos:", orcamentosError)
        throw orcamentosError
      }

      console.log("[v0] Orçamentos loaded:", orcamentosData?.length || 0)
      setOrcamentos(orcamentosData || [])

      // Calcular estatísticas
      if (orcamentosData) {
        const totalOrcamentos = orcamentosData.length
        const valorTotal = orcamentosData.reduce((sum, orc) => sum + (orc.total || 0), 0)
        const aprovados = orcamentosData.filter((orc) => orc.status === "aprovado").length
        const pendentes = orcamentosData.filter((orc) => ["rascunho", "pendente"].includes(orc.status)).length
        const rejeitados = orcamentosData.filter((orc) => orc.status === "rejeitado").length
        const taxaConversao = totalOrcamentos > 0 ? (aprovados / totalOrcamentos) * 100 : 0
        const valorMedio = totalOrcamentos > 0 ? valorTotal / totalOrcamentos : 0

        setStats({
          totalOrcamentos,
          valorTotal,
          orcamentosAprovados: aprovados,
          orcamentosPendentes: pendentes,
          orcamentosRejeitados: rejeitados,
          taxaConversao,
          valorMedioOrcamento: valorMedio,
          crescimentoMensal: 0, // TODO: Calcular crescimento mensal
        })
      }
    } catch (error) {
      console.error("[v0] Error in loadOrcamentos:", error)
      toast({
        title: "Erro ao Carregar",
        description: "Não foi possível carregar os orçamentos. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteOrcamento = async (orcamentoId: string) => {
    try {
      console.log("[v0] Deleting orçamento:", orcamentoId)

      const { error } = await supabase
        .from("orcamentos")
        .update({
          deleted_at: new Date().toISOString(),
          updated_by: (await authService.getCurrentUser())?.id,
        })
        .eq("id", orcamentoId)

      if (error) {
        console.error("[v0] Error deleting orçamento:", error)
        throw error
      }

      // Remover da lista local
      setOrcamentos((prev) => prev.filter((orc) => orc.id !== orcamentoId))

      toast({
        title: "Orçamento Excluído!",
        description: "O orçamento foi excluído com sucesso.",
        variant: "destructive",
      })

      // Recarregar estatísticas
      loadOrcamentos()
    } catch (error) {
      console.error("[v0] Error in handleDeleteOrcamento:", error)
      toast({
        title: "Erro ao Excluir",
        description: "Não foi possível excluir o orçamento. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleUpdateStatus = async (orcamentoId: string, newStatus: string) => {
    try {
      console.log("[v0] Updating orçamento status:", orcamentoId, newStatus)

      const { error } = await supabase
        .from("orcamentos")
        .update({
          status: newStatus,
          updated_by: (await authService.getCurrentUser())?.id,
        })
        .eq("id", orcamentoId)

      if (error) {
        console.error("[v0] Error updating status:", error)
        throw error
      }

      // Atualizar na lista local
      setOrcamentos((prev) => prev.map((orc) => (orc.id === orcamentoId ? { ...orc, status: newStatus as any } : orc)))

      toast({
        title: "Status Atualizado!",
        description: `O orçamento foi marcado como ${newStatus}.`,
      })

      // Recarregar estatísticas
      loadOrcamentos()
    } catch (error) {
      console.error("[v0] Error in handleUpdateStatus:", error)
      toast({
        title: "Erro ao Atualizar",
        description: "Não foi possível atualizar o status. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "rascunho":
        return "bg-gray-100 text-gray-800"
      case "pendente":
        return "bg-blue-100 text-blue-800"
      case "aprovado":
        return "bg-green-100 text-green-800"
      case "rejeitado":
        return "bg-red-100 text-red-800"
      case "convertido":
        return "bg-purple-100 text-purple-800"
      case "expirado":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "rascunho":
        return "Rascunho"
      case "pendente":
        return "Pendente"
      case "aprovado":
        return "Aprovado"
      case "rejeitado":
        return "Rejeitado"
      case "convertido":
        return "Convertido"
      case "expirado":
        return "Expirado"
      default:
        return status
    }
  }

  const filteredOrcamentos = orcamentos.filter((orcamento) => {
    const matchesSearch =
      orcamento.cliente_nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      orcamento.numero_orcamento.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === "todos" || orcamento.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const handleViewOrcamento = (orcamento: Orcamento) => {
    setSelectedOrcamento(orcamento)
    setViewDialogOpen(true)
  }

  const handleEditOrcamento = (orcamento: Orcamento) => {
    setSelectedOrcamento(orcamento)
    setEditDialogOpen(true)
  }

  const handleApprovalOrcamento = (orcamento: Orcamento) => {
    setSelectedOrcamento(orcamento)
    setApprovalDialogOpen(true)
  }

  const handleOrcamentoUpdate = (updatedOrcamento: Orcamento) => {
    setOrcamentos((prev) => prev.map((orc) => (orc.id === updatedOrcamento.id ? updatedOrcamento : orc)))
    loadOrcamentos() // Reload to update stats
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex flex-col min-h-screen w-full bg-background">
          <TopHeader title="Orçamentos" />
          <div className="flex flex-1">
            {!isMobile && <Sidebar />}
            <main className="flex-1 p-4 md:p-6 lg:p-8">
              <div className="max-w-6xl mx-auto w-full">
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Carregando orçamentos...</p>
                  </div>
                </div>
              </div>
            </main>
            {isMobile && <BottomNav />}
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen w-full bg-background">
        <TopHeader title="Orçamentos" />
        <div className="flex flex-1">
          {!isMobile && <Sidebar />}
          <main className="flex-1 p-4 md:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 pt-6">
                <div className="bg-blue-500 text-white rounded-lg shadow-lg p-6 min-h-[140px] flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium opacity-90">Total de Orçamentos</h3>
                    <FileText className="h-5 w-5 opacity-80" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="text-3xl font-bold mb-2">{stats.totalOrcamentos}</div>
                    <p className="text-xs opacity-80">
                      Valor médio: Kz{stats.valorMedioOrcamento.toLocaleString("pt-AO", { maximumFractionDigits: 0 })}
                    </p>
                  </div>
                </div>

                <div className="bg-green-500 text-white rounded-lg shadow-lg p-6 min-h-[140px] flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium opacity-90">Valor Total</h3>
                    <DollarSign className="h-5 w-5 opacity-80" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="text-3xl font-bold mb-2">Kz{stats.valorTotal.toLocaleString("pt-AO")}</div>
                    <p className="text-xs opacity-80">Taxa conversão: {stats.taxaConversao.toFixed(1)}%</p>
                  </div>
                </div>

                <div className="bg-purple-500 text-white rounded-lg shadow-lg p-6 min-h-[140px] flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium opacity-90">Aprovados</h3>
                    <CheckCircle className="h-5 w-5 opacity-80" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="text-3xl font-bold mb-2">{stats.orcamentosAprovados}</div>
                    <p className="text-xs opacity-80">
                      {stats.totalOrcamentos > 0
                        ? ((stats.orcamentosAprovados / stats.totalOrcamentos) * 100).toFixed(1)
                        : 0}
                      % do total
                    </p>
                  </div>
                </div>

                <div className="bg-orange-500 text-white rounded-lg shadow-lg p-6 min-h-[140px] flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium opacity-90">Pendentes</h3>
                    <Clock className="h-5 w-5 opacity-80" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="text-3xl font-bold mb-2">{stats.orcamentosPendentes}</div>
                    <p className="text-xs opacity-80">Aguardando aprovação</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                  <div className="relative w-full sm:max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por cliente ou número..."
                      className="pl-9 w-full border border-gray-300"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-full sm:w-[180px] border border-gray-300">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Filtrar por status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos</SelectItem>
                      <SelectItem value="rascunho">Rascunho</SelectItem>
                      <SelectItem value="pendente">Pendente</SelectItem>
                      <SelectItem value="aprovado">Aprovado</SelectItem>
                      <SelectItem value="rejeitado">Rejeitado</SelectItem>
                      <SelectItem value="convertido">Convertido</SelectItem>
                      <SelectItem value="expirado">Expirado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={() => router.push("/novo-orcamento")}
                  className="w-full sm:w-auto bg-blue-500 hover:bg-blue-600 text-white"
                >
                  <PlusCircle className="mr-2 h-5 w-5" />
                  Novo Orçamento
                </Button>
              </div>

              {filteredOrcamentos.length === 0 ? (
                <Card className="p-8 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Nenhum orçamento encontrado</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchTerm || filterStatus !== "todos"
                      ? "Tente ajustar os filtros de busca."
                      : "Comece criando seu primeiro orçamento."}
                  </p>
                  {!searchTerm && filterStatus === "todos" && (
                    <Button
                      onClick={() => router.push("/novo-orcamento")}
                      className="bg-blue-500 hover:bg-blue-600 text-white"
                    >
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Criar Primeiro Orçamento
                    </Button>
                  )}
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredOrcamentos.map((orcamento) => (
                    <Card key={orcamento.id} className="shadow-sm hover:shadow-md transition-shadow duration-200">
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-lg font-medium flex items-center gap-2">
                          <Users className="h-5 w-5 text-muted-foreground" />
                          <div className="flex flex-col">
                            <span>{orcamento.cliente_nome}</span>
                            <span className="text-sm text-muted-foreground font-normal">
                              {orcamento.numero_orcamento}
                            </span>
                          </div>
                        </CardTitle>
                        <Badge className={getStatusColor(orcamento.status)}>{getStatusText(orcamento.status)}</Badge>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                          <div>
                            <p className="text-muted-foreground">Valor Total</p>
                            <p className="font-bold text-xl flex items-center gap-1">
                              <DollarSign className="h-5 w-5 text-green-600" />
                              Kz{orcamento.total.toLocaleString("pt-AO")}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Data</p>
                            <p className="font-medium flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {new Date(orcamento.created_at).toLocaleDateString("pt-AO")}
                            </p>
                          </div>
                        </div>

                        {orcamento.data_validade && (
                          <div className="mb-4">
                            <p className="text-muted-foreground text-sm">Validade</p>
                            <p className="font-medium text-sm">
                              {new Date(orcamento.data_validade).toLocaleDateString("pt-AO")}
                            </p>
                          </div>
                        )}

                        <Separator className="my-4" />

                        <div className="mb-4">
                          <p className="text-muted-foreground text-sm mb-1">
                            Itens ({orcamento.orcamento_itens?.length || 0})
                          </p>
                          {orcamento.orcamento_itens && orcamento.orcamento_itens.length > 0 && (
                            <div className="text-sm">
                              <span className="text-foreground font-medium">
                                {orcamento.orcamento_itens[0].descricao}
                              </span>
                              {orcamento.orcamento_itens.length > 1 && (
                                <span className="text-muted-foreground">
                                  {" "}
                                  e mais {orcamento.orcamento_itens.length - 1} item(s)
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex justify-between items-center gap-2">
                          <div className="flex gap-1">
                            <Button variant="outline" size="sm" onClick={() => handleViewOrcamento(orcamento)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleEditOrcamento(orcamento)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleApprovalOrcamento(orcamento)}
                              disabled={orcamento.status === "convertido"}
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          </div>

                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Tem certeza de que deseja excluir o orçamento {orcamento.numero_orcamento}? Esta
                                    ação pode ser desfeita posteriormente.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteOrcamento(orcamento.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Excluir
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </main>
          {isMobile && <BottomNav />}
        </div>

        {selectedOrcamento && (
          <>
            <OrcamentoViewDialog
              isOpen={viewDialogOpen}
              onClose={() => setViewDialogOpen(false)}
              orcamento={selectedOrcamento}
              onEdit={() => {
                setViewDialogOpen(false)
                setEditDialogOpen(true)
              }}
            />

            <OrcamentoEditDialog
              isOpen={editDialogOpen}
              onClose={() => setEditDialogOpen(false)}
              orcamento={selectedOrcamento}
              onSave={handleOrcamentoUpdate}
            />

            <OrcamentoApprovalDialog
              isOpen={approvalDialogOpen}
              onClose={() => setApprovalDialogOpen(false)}
              orcamento={selectedOrcamento}
              onStatusUpdate={handleOrcamentoUpdate}
            />
          </>
        )}

        <Toaster />
      </div>
    </ProtectedRoute>
  )
}
