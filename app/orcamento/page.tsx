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
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useIsMobile } from "@/hooks/use-mobile"
import { OrcamentoViewDialog } from "@/components/dialogs/orcamento-view-dialog"
import { OrcamentoEditDialog } from "@/components/dialogs/orcamento-edit-dialog"
import { Toaster } from "@/components/ui/toaster"
import { toast } from "@/hooks/use-toast"
import { Input } from "@/components/ui/input"
import type { Orcamento } from "@/lib/types"
import { useRouter } from "next/navigation"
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
import { useAuth, useBusiness } from "@/lib/contexts/app-context"
import { usePageData } from "@/lib/hooks/use-page-data"
import { dataSyncManager } from "@/lib/utils/data-sync"

export default function OrcamentoPage() {
  const isMobile = useIsMobile()
  const router = useRouter()
  const { user } = useAuth()
  const { businessData, updateBusinessData } = useBusiness()

  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedOrcamento, setSelectedOrcamento] = useState<Orcamento | null>(null)
  const [orcamentoToDeleteId, setOrcamentoToDeleteId] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<Orcamento["status"] | "Todos">("Todos")

  const {
    data: orcamentos,
    addItem: addOrcamento,
    updateItem: updateOrcamento,
    deleteItem: deleteOrcamento,
    loading,
  } = usePageData({
    table: "budgets",
    select: "*",
    orderBy: { column: "created_at", ascending: false },
  })

  const { addItem: addTask } = usePageData({
    table: "tasks",
    select: "*",
  })

  const { addItem: addBudgetHistory } = usePageData({
    table: "budget_history",
    select: "*",
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (orcamentos.length > 0) {
      const totalOrcamentos = orcamentos.length
      const valorTotal = orcamentos.reduce((sum, orc) => sum + (orc.total_amount || 0), 0)
      const aprovados = orcamentos.filter((orc) => orc.status === "approved").length
      const pendentes = orcamentos.filter((orc) => orc.status === "draft" || orc.status === "sent").length

      updateBusinessData({
        totalBudgets: totalOrcamentos,
        totalBudgetValue: valorTotal,
        approvedBudgets: aprovados,
        pendingBudgets: pendentes,
      })
    }
  }, [orcamentos, updateBusinessData])

  const handleViewOrcamento = (orcamento: Orcamento) => {
    setSelectedOrcamento(orcamento)
    setIsViewDialogOpen(true)
  }

  const handleEditOrcamento = (orcamento: Orcamento) => {
    setSelectedOrcamento(orcamento)
    setIsEditDialogOpen(true)
  }

  const handleSaveEditedOrcamento = async (updatedOrcamento: Orcamento) => {
    try {
      await updateOrcamento(updatedOrcamento.id, {
        client_name: updatedOrcamento.cliente,
        total_amount: updatedOrcamento.total,
        status: updatedOrcamento.status,
        items: updatedOrcamento.itens,
        notes: updatedOrcamento.observacoes,
        updated_at: new Date().toISOString(),
      })

      await addBudgetHistory({
        budget_id: updatedOrcamento.id,
        action_type: "updated",
        description: `Orçamento ${updatedOrcamento.id} atualizado`,
        old_status: selectedOrcamento?.status,
        new_status: updatedOrcamento.status,
      })

      dataSyncManager.syncPageData("budgets", ["orcamento", "novo-orcamento"], {
        action: "updated",
        budget: updatedOrcamento,
      })

      toast({
        title: "Orçamento Salvo!",
        description: `O orçamento ${updatedOrcamento.id} foi atualizado com sucesso.`,
      })
    } catch (error) {
      console.error("Erro ao salvar orçamento:", error)
      toast({
        title: "Erro",
        description: "Erro ao salvar orçamento. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleSendOrcamento = async (orcamentoId: string) => {
    try {
      const orcamento = orcamentos.find((orc) => orc.id === orcamentoId)
      if (!orcamento) return

      await updateOrcamento(orcamentoId, {
        status: "sent",
        sent_at: new Date().toISOString(),
      })

      await addBudgetHistory({
        budget_id: orcamentoId,
        action_type: "sent",
        description: `Orçamento ${orcamentoId} enviado para cliente`,
        new_status: "sent",
      })

      await addTask({
        title: `Acompanhar orçamento ${orcamentoId}`,
        description: `Fazer follow-up do orçamento enviado para ${orcamento.client_name}`,
        assigned_to: user?.id,
        due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 dias
        priority: "medium",
        status: "pending",
        task_type: "budget_followup",
        related_budget_id: orcamentoId,
      })

      dataSyncManager.syncPageData("budgets", ["orcamento", "tarefas-agendadas"], {
        action: "sent",
        budget: orcamento,
      })

      toast({
        title: "Orçamento Enviado!",
        description: `O orçamento ${orcamentoId} foi enviado e uma tarefa de acompanhamento foi criada.`,
      })
    } catch (error) {
      console.error("Erro ao enviar orçamento:", error)
      toast({
        title: "Erro",
        description: "Erro ao enviar orçamento. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleDownloadOrcamento = (orcamentoId: string) => {
    toast({
      title: "Download Iniciado!",
      description: `O download do orçamento ${orcamentoId} foi iniciado.`,
    })
  }

  const handleDeleteOrcamento = async (orcamentoId: string) => {
    try {
      await deleteOrcamento(orcamentoId)

      await addBudgetHistory({
        budget_id: orcamentoId,
        action_type: "deleted",
        description: `Orçamento ${orcamentoId} excluído`,
      })

      dataSyncManager.syncPageData("budgets", ["orcamento"], {
        action: "deleted",
        budgetId: orcamentoId,
      })

      toast({
        title: "Orçamento Excluído!",
        description: `O orçamento ${orcamentoId} foi excluído com sucesso.`,
        variant: "destructive",
      })
      setOrcamentoToDeleteId(null)
    } catch (error) {
      console.error("Erro ao excluir orçamento:", error)
      toast({
        title: "Erro",
        description: "Erro ao excluir orçamento. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-800"
      case "sent":
        return "bg-blue-100 text-blue-800"
      case "approved":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      case "expired":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "draft":
        return "Rascunho"
      case "sent":
        return "Enviado"
      case "approved":
        return "Aprovado"
      case "rejected":
        return "Rejeitado"
      case "expired":
        return "Expirado"
      default:
        return status
    }
  }

  const totalOrcamentos = orcamentos.length
  const valorTotal = orcamentos.reduce((sum, orc) => sum + (orc.total_amount || 0), 0)
  const aprovados = orcamentos.filter((orc) => orc.status === "approved").length
  const pendentes = orcamentos.filter((orc) => orc.status === "draft" || orc.status === "sent").length

  const filteredOrcamentos = orcamentos.filter((orcamento) => {
    const matchesSearch = orcamento.client_name?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === "Todos" || orcamento.status === filterStatus
    return matchesSearch && matchesStatus
  })

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen w-full bg-gray-100">
        <TopHeader title="Orçamento" />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando orçamentos...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-gray-100">
      <TopHeader title="Orçamento" />
      <div className="flex flex-1">
        {!isMobile && <Sidebar />}
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-white rounded-lg shadow-sm">
          <div className="max-w-6xl mx-auto w-full">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card className="bg-blue-600 text-white">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de Orçamentos</CardTitle>
                  <FileText className="h-4 w-4 text-white" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalOrcamentos}</div>
                </CardContent>
              </Card>
              <Card className="bg-green-600 text-white">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
                  <DollarSign className="h-4 w-4 text-white" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">Kz{valorTotal.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card className="bg-purple-600 text-white">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Aprovados</CardTitle>
                  <CheckCircle className="h-4 w-4 text-white" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{aprovados}</div>
                </CardContent>
              </Card>
              <Card className="bg-orange-500 text-white">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
                  <Clock className="h-4 w-4 text-white" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{pendentes}</div>
                </CardContent>
              </Card>
            </div>

            {/* Search Bar and New Budget Button */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
              <div className="relative w-full sm:max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Buscar por cliente..."
                  className="pl-9 w-full"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button onClick={() => router.push("/novo-orcamento")}>
                <PlusCircle className="mr-2 h-5 w-5" />
                Novo Orçamento
              </Button>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
              {["Todos", "draft", "sent", "approved", "rejected", "expired"].map((status) => (
                <Button
                  key={status}
                  variant={filterStatus === status ? "default" : "outline"}
                  onClick={() => setFilterStatus(status as Orcamento["status"] | "Todos")}
                  className={filterStatus === status ? "bg-blue-600 text-white hover:bg-blue-700" : ""}
                >
                  {getStatusText(status)}
                </Button>
              ))}
            </div>

            {/* Orcamento Cards */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredOrcamentos.map((orcamento) => (
                <Card key={orcamento.id} className="shadow-sm hover:shadow-md transition-shadow duration-200">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-lg font-medium flex items-center gap-2">
                      <Users className="h-5 w-5 text-gray-600" />
                      {orcamento.client_name}
                    </CardTitle>
                    <Badge className={getStatusColor(orcamento.status)}>{getStatusText(orcamento.status)}</Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-500">Valor Total</p>
                        <p className="font-bold text-xl flex items-center gap-1">
                          <DollarSign className="h-5 w-5 text-green-600" />
                          Kz{(orcamento.total_amount || 0).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Validade</p>
                        <p className="font-medium flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {orcamento.valid_until ? new Date(orcamento.valid_until).toLocaleDateString() : "N/A"}
                        </p>
                      </div>
                    </div>
                    <Separator className="my-4" />
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Itens ({orcamento.items?.length || 0})</p>
                      {orcamento.items && orcamento.items.length > 0 && (
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-700 font-medium">{orcamento.items[0].name}</span>
                          <span className="font-semibold">Kz{(orcamento.items[0].total || 0).toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                    <Separator className="my-4" />
                    <div className="flex justify-between items-center">
                      <Button variant="outline" size="sm" onClick={() => handleViewOrcamento(orcamento)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Ver
                      </Button>
                      <div className="flex gap-2">
                        <Button variant="outline" size="icon" onClick={() => handleEditOrcamento(orcamento)}>
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Editar</span>
                        </Button>
                        <Button
                          variant={orcamento.status === "draft" || orcamento.status === "sent" ? "default" : "outline"}
                          size="icon"
                          onClick={() => handleSendOrcamento(orcamento.id)}
                          className={
                            orcamento.status === "draft" || orcamento.status === "sent"
                              ? "bg-blue-600 text-white hover:bg-blue-700"
                              : ""
                          }
                        >
                          <Send className="h-4 w-4" />
                          <span className="sr-only">Enviar</span>
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDownloadOrcamento(orcamento.id)}>
                          <Download className="h-4 w-4" />
                          <span className="sr-only">Download</span>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation()
                                setOrcamentoToDeleteId(orcamento.id)
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                              <span className="sr-only">Excluir</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza de que deseja eliminar este orçamento? Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => orcamentoToDeleteId && handleDeleteOrcamento(orcamentoToDeleteId)}
                              >
                                Eliminar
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

            {filteredOrcamentos.length === 0 && (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum orçamento encontrado</h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm || filterStatus !== "Todos"
                    ? "Tente ajustar os filtros de busca."
                    : "Comece criando seu primeiro orçamento."}
                </p>
                <Button onClick={() => router.push("/novo-orcamento")}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Criar Primeiro Orçamento
                </Button>
              </div>
            )}
          </div>
        </main>
        {isMobile && <BottomNav />}
      </div>
      {selectedOrcamento && (
        <OrcamentoViewDialog
          isOpen={isViewDialogOpen}
          onClose={() => setIsViewDialogOpen(false)}
          orcamento={selectedOrcamento}
        />
      )}
      {selectedOrcamento && (
        <OrcamentoEditDialog
          isOpen={isEditDialogOpen}
          onClose={() => setIsEditDialogOpen(false)}
          orcamento={selectedOrcamento}
          onSave={handleSaveEditedOrcamento}
        />
      )}
      <Toaster />
    </div>
  )
}
