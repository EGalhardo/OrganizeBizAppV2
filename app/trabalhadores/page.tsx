"use client"

import type React from "react"

import { useState, useEffect } from "react" // Ensure useEffect is imported
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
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
} from "lucide-react"

interface Trabalhador {
  id: string
  nome: string
  email: string
  telefone: string
  cargo: string
  departamento: string
  dataAdmissao: string
  status: "ativo" | "inativo" | "pendente"
  permissoes: string[]
  foto?: string
}

export default function TrabalhadorPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingWorker, setEditingWorker] = useState<Trabalhador | null>(null)
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    cargo: "",
    departamento: "",
    dataAdmissao: "",
    status: "ativo" as Trabalhador["status"],
    permissoes: [] as string[],
  })

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  const [trabalhadores] = useState<Trabalhador[]>([
    {
      id: "1",
      nome: "Monica Silva",
      email: "monica@organizebiz.com",
      telefone: "+244 923 456 789",
      cargo: "Gerente de Caixa",
      departamento: "Caixa",
      dataAdmissao: "2024-01-15",
      status: "ativo",
      permissoes: ["caixa", "relatorios"],
      foto: "/placeholder.svg?height=40&width=40",
    },
    {
      id: "2",
      nome: "Pedro Santos",
      email: "pedro@organizebiz.com",
      telefone: "+244 934 567 890",
      cargo: "Supervisor de Estoque",
      departamento: "Estoque",
      dataAdmissao: "2024-02-01",
      status: "ativo",
      permissoes: ["estoque", "relatorios"],
      foto: "/placeholder.svg?height=40&width=40",
    },
    {
      id: "3",
      nome: "Lucas Oliveira",
      email: "lucas@organizebiz.com",
      telefone: "+244 945 678 901",
      cargo: "Atendente",
      departamento: "Clientes",
      dataAdmissao: "2024-03-10",
      status: "ativo",
      permissoes: ["clientes"],
      foto: "/placeholder.svg?height=40&width=40",
    },
    {
      id: "4",
      nome: "Ana Costa",
      email: "ana@organizebiz.com",
      telefone: "+244 956 789 012",
      cargo: "Assistente",
      departamento: "Fornecedores",
      dataAdmissao: "2024-04-05",
      status: "pendente",
      permissoes: ["fornecedores"],
      foto: "/placeholder.svg?height=40&width=40",
    },
  ])

  const filteredWorkers = trabalhadores.filter(
    (worker) =>
      worker.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      worker.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      worker.departamento.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ativo":
        return "bg-green-100 text-green-800 border-green-200"
      case "inativo":
        return "bg-red-100 text-red-800 border-red-200"
      case "pendente":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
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
      case "pendente":
        return <Clock className="w-3 h-3" />
      default:
        return null
    }
  }

  const getDepartmentColor = (departamento: string) => {
    switch (departamento.toLowerCase()) {
      case "caixa":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "estoque":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "clientes":
        return "bg-green-100 text-green-800 border-green-200"
      case "fornecedores":
        return "bg-orange-100 text-orange-800 border-orange-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Aqui você implementaria a lógica para salvar o trabalhador
    console.log("Dados do trabalhador:", formData)
    setIsDialogOpen(false)
    setFormData({
      nome: "",
      email: "",
      telefone: "",
      cargo: "",
      departamento: "",
      dataAdmissao: "",
      status: "ativo",
      permissoes: [],
    })
  }

  const openEditDialog = (worker: Trabalhador) => {
    setEditingWorker(worker)
    setFormData({
      nome: worker.nome,
      email: worker.email,
      telefone: worker.telefone,
      cargo: worker.cargo,
      departamento: worker.departamento,
      dataAdmissao: worker.dataAdmissao,
      status: worker.status,
      permissoes: worker.permissoes,
    })
    setIsDialogOpen(true)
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
                <p className="text-gray-600">Gerencie os trabalhadores que têm acesso ao sistema</p>
              </div>

              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                    onClick={() => {
                      setEditingWorker(null)
                      setFormData({
                        nome: "",
                        email: "",
                        telefone: "",
                        cargo: "",
                        departamento: "",
                        dataAdmissao: "",
                        status: "ativo",
                        permissoes: [],
                      })
                    }}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Adicionar Trabalhador
                  </Button>
                </DialogTrigger>

                <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-gray-900">
                      {editingWorker ? "Editar Trabalhador" : "Adicionar Novo Trabalhador"}
                    </DialogTitle>
                    <DialogDescription>
                      {editingWorker
                        ? "Atualize as informações do trabalhador"
                        : "Preencha os dados para registrar um novo trabalhador"}
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="nome" className="text-sm font-medium text-gray-700">
                          Nome Completo *
                        </Label>
                        <Input
                          id="nome"
                          value={formData.nome}
                          onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                          placeholder="Digite o nome completo"
                          required
                          className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                          E-mail *
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="exemplo@email.com"
                          required
                          className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="telefone" className="text-sm font-medium text-gray-700">
                          Telefone
                        </Label>
                        <Input
                          id="telefone"
                          value={formData.telefone}
                          onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                          placeholder="+244 9XX XXX XXX"
                          className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="cargo" className="text-sm font-medium text-gray-700">
                          Cargo *
                        </Label>
                        <Input
                          id="cargo"
                          value={formData.cargo}
                          onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                          placeholder="Ex: Gerente, Supervisor, Atendente"
                          required
                          className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="departamento" className="text-sm font-medium text-gray-700">
                          Departamento *
                        </Label>
                        <Select
                          value={formData.departamento}
                          onValueChange={(value) => setFormData({ ...formData, departamento: value })}
                        >
                          <SelectTrigger className="border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                            <SelectValue placeholder="Selecione o departamento" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Caixa">Caixa</SelectItem>
                            <SelectItem value="Estoque">Estoque</SelectItem>
                            <SelectItem value="Clientes">Clientes</SelectItem>
                            <SelectItem value="Fornecedores">Fornecedores</SelectItem>
                            <SelectItem value="Pagamentos">Pagamentos</SelectItem>
                            <SelectItem value="Transferências">Transferências</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="dataAdmissao" className="text-sm font-medium text-gray-700">
                          Data de Admissão
                        </Label>
                        <Input
                          id="dataAdmissao"
                          type="date"
                          value={formData.dataAdmissao}
                          onChange={(e) => setFormData({ ...formData, dataAdmissao: e.target.value })}
                          className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="status" className="text-sm font-medium text-gray-700">
                        Status
                      </Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value: "ativo" | "inativo" | "pendente") =>
                          setFormData({ ...formData, status: value })
                        }
                      >
                        <SelectTrigger className="border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                          <SelectValue placeholder="Selecione o status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ativo">Ativo</SelectItem>
                          <SelectItem value="pendente">Pendente</SelectItem>
                          <SelectItem value="inativo">Inativo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-sm font-medium text-gray-700">Permissões de Acesso</Label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          "caixa",
                          "estoque",
                          "clientes",
                          "fornecedores",
                          "pagamentos",
                          "transferencias",
                          "relatorios",
                          "metas",
                        ].map((permissao) => (
                          <div key={permissao} className="flex items-center space-x-2">
                            <Switch
                              id={permissao}
                              checked={formData.permissoes.includes(permissao)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setFormData({ ...formData, permissoes: [...formData.permissoes, permissao] })
                                } else {
                                  setFormData({
                                    ...formData,
                                    permissoes: formData.permissoes.filter((p) => p !== permissao),
                                  })
                                }
                              }}
                            />
                            <Label htmlFor={permissao} className="text-sm capitalize">
                              {permissao}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsDialogOpen(false)}
                        className="border-gray-300 text-gray-700 hover:bg-gray-50"
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="submit"
                        className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                      >
                        {editingWorker ? "Atualizar" : "Adicionar"} Trabalhador
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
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
                    <p className="text-white text-sm font-medium">Pendentes</p>
                    <p className="text-2xl font-bold text-white">
                      {trabalhadores.filter((w) => w.status === "pendente").length}
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-white" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#f97316] border-[#f97316] hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white text-sm font-medium">Departamentos</p>
                    <p className="text-2xl font-bold text-white">
                      {new Set(trabalhadores.map((w) => w.departamento)).size}
                    </p>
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
                placeholder="Buscar por nome, email ou departamento..."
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
                        <AvatarImage src={worker.foto || "/placeholder.svg"} alt={worker.nome} />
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
                        <CardDescription className="text-gray-600">{worker.cargo}</CardDescription>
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
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4" />
                      <span>{worker.telefone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>Admitido em {new Date(worker.dataAdmissao).toLocaleDateString("pt-BR")}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Badge className={`${getDepartmentColor(worker.departamento)} text-xs font-medium border`}>
                      {worker.departamento}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-600"
                        onClick={() => openEditDialog(worker)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600">
                        <Trash2 className="w-4 h-4 text-red-500" /> {/* Added text-red-500 */}
                      </Button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100">
                    <div className="flex flex-wrap gap-1">
                      {worker.permissoes.slice(0, 3).map((permissao) => (
                        <Badge key={permissao} variant="secondary" className="text-xs bg-gray-100 text-gray-700">
                          {permissao}
                        </Badge>
                      ))}
                      {worker.permissoes.length > 3 && (
                        <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-700">
                          +{worker.permissoes.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredWorkers.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum trabalhador encontrado</h3>
              <p className="text-gray-600 mb-6">
                {searchTerm ? "Tente ajustar os termos de busca" : "Comece adicionando o primeiro trabalhador"}
              </p>
              {!searchTerm && (
                <Button
                  onClick={() => setIsDialogOpen(true)}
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
    </div>
  )
}
