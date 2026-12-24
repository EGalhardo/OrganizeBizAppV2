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
import { useToast } from "@/components/ui/use-toast"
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

export default function OrcamentoPage() {
  const isMobile = useIsMobile()
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([
    {
      id: "ORC001",
      cliente: "João Silva",
      dataCriacao: new Date("2024-07-10"),
      validade: new Date("2024-07-20"),
      total: 7000, // Updated total
      status: "enviado",
      itens: [{ id: "I001", nome: "Funge com Galinha Rija", quantidade: 2, preco: 3500, total: 7000 }],
      subtotal: 7000,
      desconto: 0,
      observacoes: "Orçamento para almoço de negócios.",
    },
    {
      id: "ORC002",
      cliente: "Maria Santos",
      dataCriacao: new Date("2024-07-12"),
      validade: new Date("2024-07-20"),
      total: 1200000, // Updated total
      status: "aprovado",
      itens: [{ id: "I003", nome: "iPhone 15 Pro", quantidade: 1, preco: 1200000, total: 1200000 }],
      subtotal: 1200000,
      desconto: 0,
      observacoes: "Proposta para compra de novo smartphone.",
    },
    {
      id: "ORC003",
      cliente: "Pedro Costa",
      dataCriacao: new Date("2024-07-05"),
      validade: new Date("2024-07-15"), // Adjusted validity
      total: 4000, // Updated total
      status: "rascunho",
      itens: [{ id: "I005", nome: "Calulu de Peixe", quantidade: 1, preco: 4000, total: 4000 }],
      subtotal: 4000,
      desconto: 0,
      observacoes: "Rascunho para pedido de jantar.",
    },
    {
      id: "ORC004",
      cliente: "Ana Oliveira",
      dataCriacao: new Date("2024-07-01"),
      validade: new Date("2024-07-10"), // Adjusted validity
      total: 1800000, // Updated total
      status: "expirado",
      itens: [{ id: "I006", nome: "MacBook Air M3", quantidade: 1, preco: 1800000, total: 1800000 }],
      subtotal: 1800000,
      desconto: 0,
      observacoes: "Cliente optou por outro modelo de laptop.",
    },
    {
      id: "ORC005",
      cliente: "Carlos Pereira",
      dataCriacao: new Date("2024-07-15"),
      validade: new Date("2024-07-25"),
      total: 5000,
      status: "enviado",
      itens: [
        { id: "I007", nome: "Prato do Dia", quantidade: 1, preco: 2500, total: 2500 },
        { id: "I008", nome: "Sumo Natural", quantidade: 2, preco: 800, total: 1600 },
        { id: "I009", nome: "Água Mineral", quantidade: 2, preco: 500, total: 1000 },
      ],
      subtotal: 5100,
      desconto: 100,
      observacoes: "Orçamento para refeição e bebidas.",
    },
    {
      id: "ORC006",
      cliente: "Sofia Rodrigues",
      dataCriacao: new Date("2024-07-18"),
      validade: new Date("2024-07-28"),
      total: 950000,
      status: "rascunho",
      itens: [{ id: "I010", nome: "Samsung Galaxy S24", quantidade: 1, preco: 950000, total: 950000 }],
      subtotal: 950000,
      desconto: 0,
      observacoes: "Rascunho para novo celular.",
    },
  ])

  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedOrcamento, setSelectedOrcamento] = useState<Orcamento | null>(null)
  const [orcamentoToDeleteId, setOrcamentoToDeleteId] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<Orcamento["status"] | "Todos">("Todos")

  const handleViewOrcamento = (orcamento: Orcamento) => {
    setSelectedOrcamento(orcamento)
    setIsViewDialogOpen(true)
  }

  const handleEditOrcamento = (orcamento: Orcamento) => {
    setSelectedOrcamento(orcamento)
    setIsEditDialogOpen(true)
  }

  const handleSaveEditedOrcamento = (updatedOrcamento: Orcamento) => {
    setOrcamentos((prevOrcamentos) =>
      prevOrcamentos.map((orc) => (orc.id === updatedOrcamento.id ? updatedOrcamento : orc)),
    )
    toast({
      title: "Orçamento Salvo!",
      description: `O orçamento ${updatedOrcamento.id} foi atualizado com sucesso.`,
    })
  }

  const handleSendOrcamento = (orcamentoId: string) => {
    toast({
      title: "Orçamento Enviado!",
      description: `O orçamento ${orcamentoId} foi enviado com sucesso.`,
    })
  }

  const handleDownloadOrcamento = (orcamentoId: string) => {
    toast({
      title: "Download Iniciado!",
      description: `O download do orçamento ${orcamentoId} foi iniciado.`,
    })
  }

  const handleDeleteOrcamento = (orcamentoId: string) => {
    setOrcamentos((prevOrcamentos) => prevOrcamentos.filter((orc) => orc.id !== orcamentoId))
    toast({
      title: "Orçamento Excluído!",
      description: `O orçamento ${orcamentoId} foi excluído com sucesso.`,
      variant: "destructive",
    })
    setOrcamentoToDeleteId(null) // Reset the ID after deletion
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "rascunho":
        return "bg-gray-100 text-gray-800"
      case "enviado":
        return "bg-blue-100 text-blue-800"
      case "aprovado":
        return "bg-green-100 text-green-800"
      case "rejeitado":
        return "bg-red-100 text-red-800"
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
      case "enviado":
        return "Enviado"
      case "aprovado":
        return "Aprovado"
      case "rejeitado":
        return "Rejeitado"
      case "expirado":
        return "Expirado"
      default:
        return status
    }
  }

  const totalOrcamentos = orcamentos.length
  const valorTotal = orcamentos.reduce((sum, orc) => sum + orc.total, 0)
  const aprovados = orcamentos.filter((orc) => orc.status === "aprovado").length
  const pendentes = orcamentos.filter((orc) => orc.status === "rascunho" || orc.status === "enviado").length

  const filteredOrcamentos = orcamentos.filter((orcamento) => {
    const matchesSearch = orcamento.cliente.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === "Todos" || orcamento.status === filterStatus
    return matchesSearch && matchesStatus
  })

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
                  <div className="text-2xl font-bold">Kz{valorTotal.toLocaleString("pt-AO")}</div>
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
              {["Todos", "rascunho", "enviado", "aprovado", "rejeitado", "expirado"].map((status) => (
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
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-lg font-medium flex items-center gap-2">
                      <Users className="h-5 w-5 text-gray-600" />
                      {orcamento.cliente}
                    </CardTitle>
                    <Badge className={getStatusColor(orcamento.status)}>{getStatusText(orcamento.status)}</Badge>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-3">
                      <div className="flex flex-col space-y-1">
                        <p className="text-gray-500 text-sm">Valor Total</p>
                        <p className="font-bold text-xl flex items-center gap-1">
                          <DollarSign className="h-5 w-5 text-green-600" />
                          Kz{orcamento.total.toLocaleString("pt-AO")}
                        </p>
                      </div>
                      <div className="flex flex-col space-y-1">
                        <p className="text-gray-500 text-sm">Validade</p>
                        <p className="font-medium flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {orcamento.validade.toLocaleDateString("pt-AO")}
                        </p>
                      </div>
                    </div>

                    <Separator className="my-3" />

                    <div className="space-y-2">
                      <p className="text-gray-500 text-sm">Itens ({orcamento.itens.length})</p>
                      {orcamento.itens.length > 0 && (
                        <div className="flex justify-between items-center text-sm bg-gray-50 p-2 rounded">
                          <span className="text-gray-700 font-medium truncate mr-2">{orcamento.itens[0].nome}</span>
                          <span className="font-semibold text-green-600 whitespace-nowrap">
                            Kz{orcamento.itens[0].total.toLocaleString("pt-AO")}
                          </span>
                        </div>
                      )}
                    </div>

                    <Separator className="my-3" />

                    <div className="flex flex-col space-y-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewOrcamento(orcamento)}
                        className="w-full"
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        Ver Detalhes
                      </Button>

                      <div className="grid grid-cols-4 gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditOrcamento(orcamento)}>
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Editar</span>
                        </Button>
                        <Button
                          variant={
                            orcamento.status === "rascunho" || orcamento.status === "enviado" ? "default" : "outline"
                          }
                          size="sm"
                          onClick={() => handleSendOrcamento(orcamento.id)}
                          className={
                            orcamento.status === "rascunho" || orcamento.status === "enviado"
                              ? "bg-blue-600 text-white hover:bg-blue-700"
                              : ""
                          }
                        >
                          <Send className="h-4 w-4" />
                          <span className="sr-only">Enviar</span>
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDownloadOrcamento(orcamento.id)}>
                          <Download className="h-4 w-4" />
                          <span className="sr-only">Download</span>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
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
