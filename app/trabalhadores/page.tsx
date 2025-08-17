"use client"

import { useState, useEffect } from "react"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Search,
  Users,
  UserPlus,
  Mail,
  Phone,
  Calendar,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  Building,
  Eye,
  Shield,
  AlertTriangle,
  UserMinus,
} from "lucide-react"
import { TrabalhadorAddDialog } from "@/components/dialogs/trabalhador-add-dialog"
import { TrabalhadorEditDialog } from "@/components/dialogs/trabalhador-edit-dialog"
import { TrabalhadorViewDialog } from "@/components/dialogs/trabalhador-view-dialog"
import { TrabalhadorPermissionsDialog } from "@/components/dialogs/trabalhador-permissions-dialog"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import type { Trabalhador, Funcao } from "@/lib/types"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function TrabalhadorPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [trabalhadores, setTrabalhadores] = useState<Trabalhador[]>([])
  const [funcoes, setFuncoes] = useState<Funcao[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Dialog states
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isPermissionsDialogOpen, setIsPermissionsDialogOpen] = useState(false)
  const [selectedTrabalhador, setSelectedTrabalhador] = useState<Trabalhador | null>(null)

  // Delete confirmation
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [trabalhadorToDelete, setTrabalhadorToDelete] = useState<Trabalhador | null>(null)

  const supabase = createClient()

  useEffect(() => {
    window.scrollTo(0, 0)
    loadData()
  }, [])

  const loadData = async () => {
    if (!supabase) {
      toast.error("Erro de configuração do Supabase")
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)

      const { data: trabalhadoresData, error: trabalhadoresError } = await supabase
        .from("trabalhadores")
        .select(`
          *,
          funcao:funcoes(*)
        `)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })

      if (trabalhadoresError) {
        console.error("[v0] Error loading trabalhadores:", trabalhadoresError)
        toast.error("Erro ao carregar trabalhadores")
        return
      }

      const { data: funcoesData, error: funcoesError } = await supabase.from("funcoes").select("*").order("nome")

      if (funcoesError) {
        console.error("[v0] Error loading funcoes:", funcoesError)
        toast.error("Erro ao carregar funções")
        return
      }

      setTrabalhadores(trabalhadoresData || [])
      setFuncoes(funcoesData || [])
    } catch (error) {
      console.error("[v0] Unexpected error loading data:", error)
      toast.error("Erro inesperado ao carregar dados")
    } finally {
      setIsLoading(false)
    }
  }

  const filteredWorkers = trabalhadores.filter(
    (worker) =>
      worker.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      worker.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (worker.funcao?.nome || "").toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ativo":
        return "bg-green-100 text-green-800 border-green-200"
      case "inativo":
        return "bg-gray-100 text-gray-800 border-gray-200"
      case "suspenso":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "demitido":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ativo":
        return <CheckCircle className="w-3 h-3" />
      case "inativo":
        return <XCircle className="w-3 h-3" />
      case "suspenso":
        return <AlertTriangle className="w-3 h-3" />
      case "demitido":
        return <UserMinus className="w-3 h-3" />
      default:
        return <Clock className="w-3 h-3" />
    }
  }

  const handleDeleteTrabalhador = async () => {
    if (!trabalhadorToDelete || !supabase) return

    try {
      const { error } = await supabase
        .from("trabalhadores")
        .update({
          deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", trabalhadorToDelete.id)

      if (error) {
        console.error("[v0] Error deleting trabalhador:", error)
        toast.error("Erro ao excluir trabalhador")
        return
      }

      toast.success("Trabalhador excluído com sucesso!")
      loadData() // Reload data
    } catch (error) {
      console.error("[v0] Unexpected error deleting trabalhador:", error)
      toast.error("Erro inesperado ao excluir trabalhador")
    } finally {
      setDeleteDialogOpen(false)
      setTrabalhadorToDelete(null)
    }
  }

  const handleViewTrabalhador = (trabalhador: Trabalhador) => {
    setSelectedTrabalhador(trabalhador)
    setIsViewDialogOpen(true)
  }

  const handleEditTrabalhador = (trabalhador: Trabalhador) => {
    setSelectedTrabalhador(trabalhador)
    setIsEditDialogOpen(true)
  }

  const handlePermissionsTrabalhador = (trabalhador: Trabalhador) => {
    setSelectedTrabalhador(trabalhador)
    setIsPermissionsDialogOpen(true)
  }

  const confirmDelete = (trabalhador: Trabalhador) => {
    setTrabalhadorToDelete(trabalhador)
    setDeleteDialogOpen(true)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <TopHeader title="Trabalhadores" />
        <div className="flex">
          <div className="hidden lg:block">
            <Sidebar activeTab="trabalhadores" />
          </div>
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-7xl mx-auto">
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Carregando trabalhadores...</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <TopHeader title="Trabalhadores" />

      <div className="flex">
        <div className="hidden lg:block">
          <Sidebar activeTab="trabalhadores" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Gestão de Trabalhadores</h1>
                <p className="text-gray-600">Gerencie os trabalhadores e suas permissões de acesso ao sistema</p>
              </div>

              <Button
                onClick={() => setIsAddDialogOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Adicionar Trabalhador
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="bg-[#2563eb] border-[#2563eb] hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white text-sm font-medium">Total</p>
                    <p className="text-2xl font-bold text-white">{trabalhadores.length}</p>
                  </div>
                  <Users className="w-8 h-8 text-white" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#16a34a] border-[#16a34a] hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white text-sm font-medium">Ativos</p>
                    <p className="text-2xl font-bold text-white">
                      {trabalhadores.filter((w) => w.status === "ativo").length}
                    </p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-white" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#9333ea] border-[#9333ea] hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white text-sm font-medium">Suspensos</p>
                    <p className="text-2xl font-bold text-white">
                      {trabalhadores.filter((w) => w.status === "suspenso").length}
                    </p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-white" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#f97316] border-[#f97316] hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white text-sm font-medium">Funções</p>
                    <p className="text-2xl font-bold text-white">{funcoes.length}</p>
                  </div>
                  <Building className="w-8 h-8 text-white" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar por nome, email ou função..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500 bg-white shadow-sm"
              />
            </div>
          </div>

          {/* Workers List */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredWorkers.map((worker) => (
              <Card
                key={worker.id}
                className="hover:shadow-lg transition-all duration-300 transform hover:scale-105 bg-white border-gray-200"
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-12 h-12 border-2 border-gray-200">
                        <AvatarImage src={worker.foto_url || "/placeholder.svg"} alt={worker.nome} />
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white font-semibold">
                          {worker.nome
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg font-semibold text-gray-900">{worker.nome}</CardTitle>
                        <p className="text-sm text-gray-600">{worker.funcao?.nome || "Sem função"}</p>
                      </div>
                    </div>
                    <Badge
                      className={`${getStatusColor(worker.status)} flex items-center gap-1 text-xs font-medium border`}
                    >
                      {getStatusIcon(worker.status)}
                      {worker.status.charAt(0).toUpperCase() + worker.status.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="w-4 h-4" />
                      <span className="truncate">{worker.email}</span>
                    </div>
                    {worker.telefone && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="w-4 h-4" />
                        <span>{worker.telefone}</span>
                      </div>
                    )}
                    {worker.data_admissao && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>Admitido em {new Date(worker.data_admissao).toLocaleDateString("pt-AO")}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-600"
                        onClick={() => handleViewTrabalhador(worker)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 hover:bg-green-50 hover:text-green-600"
                        onClick={() => handleEditTrabalhador(worker)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 hover:bg-purple-50 hover:text-purple-600"
                        onClick={() => handlePermissionsTrabalhador(worker)}
                      >
                        <Shield className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                        onClick={() => confirmDelete(worker)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredWorkers.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-blue-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum trabalhador encontrado</h3>
              <p className="text-gray-600 mb-6">
                {searchTerm ? "Tente ajustar os termos de busca" : "Comece adicionando o primeiro trabalhador"}
              </p>
              {!searchTerm && (
                <Button
                  onClick={() => setIsAddDialogOpen(true)}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Adicionar Primeiro Trabalhador
                </Button>
              )}
            </div>
          )}
        </main>
      </div>

      <div className="lg:hidden">
        <BottomNav />
      </div>

      {/* Dialogs */}
      <TrabalhadorAddDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onSuccess={loadData}
        funcoes={funcoes}
      />

      {selectedTrabalhador && (
        <>
          <TrabalhadorEditDialog
            open={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            trabalhador={selectedTrabalhador}
            onSuccess={loadData}
            funcoes={funcoes}
          />

          <TrabalhadorViewDialog
            open={isViewDialogOpen}
            onOpenChange={setIsViewDialogOpen}
            trabalhador={selectedTrabalhador}
          />

          <TrabalhadorPermissionsDialog
            open={isPermissionsDialogOpen}
            onOpenChange={setIsPermissionsDialogOpen}
            trabalhador={selectedTrabalhador}
            onSuccess={loadData}
          />
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o trabalhador "{trabalhadorToDelete?.nome}"? Esta ação não pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteTrabalhador} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
