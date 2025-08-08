"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BottomNav } from "@/components/bottom-nav"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { MetaDialog } from "@/components/dialogs/meta-dialog"
import { EmptyState } from "@/components/empty-state"
import { EnhancedSearch } from "@/components/enhanced-search"
import { useToast } from "@/hooks/use-toast"
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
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
import { TrendingUp, TrendingDown, Users, Package, CreditCard, ArrowUpDown, Target, Plus, Calendar, Trophy, AlertCircle, CheckCircle2, Clock, Trash2 } from 'lucide-react'
import type { Meta } from "@/lib/types"
import { AnimatedCounter } from "@/components/animated-counter"
import { createClient } from "@/utils/supabase/client" // Import Supabase client

type Module = "Caixa" | "Estoque" | "Clientes" | "Fornecedores" | "Transferencias" | "Pagamentos"

const moduleConfig = {
  Caixa: {
    title: "Metas de Caixa",
    icon: TrendingUp,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
  },
  Estoque: {
    title: "Metas de Estoque",
    icon: Package,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
  },
  Clientes: {
    title: "Metas de Clientes",
    icon: Users,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
  },
  Fornecedores: {
    title: "Metas de Fornecedores",
    icon: TrendingDown,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
  },
  Transferencias: {
    title: "Metas de Transferências",
    icon: ArrowUpDown,
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
    borderColor: "border-indigo-200",
  },
  Pagamentos: {
    title: "Metas de Pagamentos",
    icon: CreditCard,
    color: "text-teal-600",
    bgColor: "bg-teal-50",
    borderColor: "border-teal-200",
  },
}

// Dados simulados para demonstração
const mockMetas: Record<Module, Meta[]> = {
  Caixa: [
    {
      id: "1",
      modulo: "Caixa",
      tipo: "Receita",
      periodo: "Mensal",
      titulo: "Receita Mensal",
      descricao: "Atingir Kz 50.000 em receitas mensais",
      valorMeta: 50000,
      valorAtual: 35000,
      dataInicio: new Date("2024-01-01"),
      dataFim: new Date("2024-01-31"),
      status: "Ativa",
    },
    {
      id: "2",
      modulo: "Caixa",
      tipo: "Despesa",
      periodo: "Mensal",
      titulo: "Redução de Despesas",
      descricao: "Manter despesas abaixo de Kz 15.000",
      valorMeta: 15000,
      valorAtual: 12500,
      dataInicio: new Date("2024-01-01"),
      dataFim: new Date("2024-01-31"),
      status: "Ativa",
    },
  ],
  Estoque: [
    {
      id: "3",
      modulo: "Estoque",
      tipo: "TotalStock",
      periodo: "Mensal",
      titulo: "Rotatividade de Estoque",
      descricao: "Aumentar rotatividade para 85%",
      valorMeta: 85,
      valorAtual: 72,
      dataInicio: new Date("2024-01-01"),
      dataFim: new Date("2024-02-15"),
      status: "Ativa",
    },
  ],
  Clientes: [
    {
      id: "4",
      modulo: "Clientes",
      tipo: "Total",
      periodo: "Mensal",
      titulo: "Novos Clientes",
      descricao: "Cadastrar 50 novos clientes",
      valorMeta: 50,
      valorAtual: 32,
      dataInicio: new Date("2024-01-01"),
      dataFim: new Date("2024-01-31"),
      status: "Ativa",
    },
  ],
  Fornecedores: [],
  Transferencias: [],
  Pagamentos: [],
}

export default function MetasPage() {
  const { toast } = useToast()
  const [selectedModule, setSelectedModule] = useState<Module>("Caixa")
  const [showMetaDialog, setShowMetaDialog] = useState(false)
  const [metas, setMetas] = useState<Record<Module, Meta[]>>(mockMetas)
  const [searchQuery, setSearchQuery] = useState("")
  const [filteredMetas, setFilteredMetas] = useState<Meta[]>([])
  const [metaToDeleteId, setMetaToDeleteId] = useState<string | null>(null)
  const supabase = createClient() // Initialize Supabase client

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
    // Optionally, fetch existing metas from Supabase on load
    fetchMetas()
  }, [selectedModule]) // Refetch metas when module changes

  const fetchMetas = async () => {
    const { data, error } = await supabase
      .from("metas")
      .select("*")
      .eq("modulo", selectedModule) // Filter by selected module
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching metas:", error)
      toast({
        title: "Erro ao carregar metas",
        description: "Não foi possível carregar as metas do Supabase.",
        variant: "destructive",
      })
    } else if (data) {
      // Map Supabase data to Meta type, converting date strings to Date objects
      const fetchedMetas: Meta[] = data.map((item) => ({
        id: item.id,
        modulo: item.modulo,
        tipo: item.tipo,
        periodo: item.periodo,
        titulo: item.name, // Map 'name' from DB to 'titulo'
        descricao: item.description,
        valorMeta: item.target_amount,
        valorAtual: item.current_amount,
        dataInicio: new Date(item.created_at), // Assuming created_at is dataInicio
        dataFim: new Date(item.due_date),
        status: item.status === "pending" ? "Ativa" : item.status === "achieved" ? "Concluida" : "Pausada", // Map DB status to frontend status
      }))

      setMetas((prev) => ({
        ...prev,
        [selectedModule]: fetchedMetas,
      }))
    }
  }

  const config = moduleConfig[selectedModule]
  const Icon = config.icon
  const currentMetas = metas[selectedModule] || []

  const handleMetaSubmit = async (data: Omit<Meta, "id" | "valorAtual" | "dataInicio" | "status">) => {
    const newMetaForDB = {
      modulo: data.modulo,
      tipo: data.tipo,
      periodo: data.periodo,
      name: data.titulo, // Map to 'name' column in DB
      description: data.descricao,
      target_amount: data.valorMeta,
      current_amount: 0, // Always start at 0 for new metas
      due_date: data.dataFim.toISOString().split("T")[0], // Format date for DB
      status: "pending", // Default status for new metas in DB
    }

    const { data: insertedData, error } = await supabase.from("metas").insert([newMetaForDB]).select()

    if (error) {
      console.error("Error inserting meta:", error)
      toast({
        title: "Erro ao criar meta",
        description: `Não foi possível adicionar a meta "${data.titulo}".`,
        variant: "destructive",
      })
    } else if (insertedData && insertedData.length > 0) {
      const newMeta: Meta = {
        id: insertedData[0].id,
        modulo: insertedData[0].modulo,
        tipo: insertedData[0].tipo,
        periodo: insertedData[0].periodo,
        titulo: insertedData[0].name,
        descricao: insertedData[0].description,
        valorMeta: insertedData[0].target_amount,
        valorAtual: insertedData[0].current_amount,
        dataInicio: new Date(insertedData[0].created_at),
        dataFim: new Date(insertedData[0].due_date),
        status: insertedData[0].status === "pending" ? "Ativa" : "Ativa", // Ensure frontend status is 'Ativa'
      }

      setMetas((prev) => ({
        ...prev,
        [selectedModule]: [...(prev[selectedModule] || []), newMeta],
      }))

      toast({
        title: "Meta criada com sucesso! 🎯",
        description: `A meta "${data.titulo}" foi adicionada ao módulo ${selectedModule}.`,
        variant: "success",
      })
    }
  }

  const handleDeleteMeta = async () => {
    if (metaToDeleteId) {
      const { error } = await supabase.from("metas").delete().eq("id", metaToDeleteId)

      if (error) {
        console.error("Error deleting meta:", error)
        toast({
          title: "Erro ao eliminar meta",
          description: "Não foi possível eliminar a meta do Supabase.",
          variant: "destructive",
        })
      } else {
        setMetas((prev) => ({
          ...prev,
          [selectedModule]: (prev[selectedModule] || []).filter((meta) => meta.id !== metaToDeleteId),
        }))
        toast({
          title: "Meta eliminada! ✅",
          description: "A meta foi removida com sucesso.",
          variant: "success",
        })
      }
      setMetaToDeleteId(null) // Reset the ID after deletion
    }
  }

  const handleSearch = (query: string, filters: any[]) => {
    setSearchQuery(query)
    // Implementar lógica de busca aqui
    const filtered = currentMetas.filter(
      (meta) =>
        meta.titulo.toLowerCase().includes(query.toLowerCase()) ||
        meta.descricao.toLowerCase().includes(query.toLowerCase()),
    )
    setFilteredMetas(filtered)
  }

  const calculateProgress = (atual: number, meta: number) => {
    return Math.min((atual / meta) * 100, 100)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Concluida":
        return "bg-emerald-500"
      case "Ativa":
        return "bg-blue-500"
      case "Pausada":
        return "bg-yellow-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Concluida":
        return CheckCircle2
      case "Ativa":
        return Clock
      case "Pausada":
        return AlertCircle
      default:
        return Target
    }
  }

  const getProgressColor = (progress: number) => {
    if (progress >= 100) return "bg-emerald-500"
    if (progress >= 75) return "bg-blue-500"
    if (progress >= 50) return "bg-yellow-500"
    return "bg-red-500"
  }

  const displayMetas = searchQuery ? filteredMetas : currentMetas

  return (
    <div className="h-screen bg-white dark:bg-gray-900 flex flex-col overflow-hidden">
      <TopHeader title="Metas" />

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="metas" />
        </div>

        {/* Main Content - Fixed Height, No Scroll */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 px-3 sm:px-4 lg:px-6 py-4 pb-16 lg:pb-4 overflow-y-auto overflow-x-hidden">
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Module Selector */}
              <Card
                className="shadow-lg border hover:shadow-xl hover:scale-105 transition-all duration-300 dark:bg-gray-800"
                style={{ borderColor: "#D1D5DB" }}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div
                              className={`w-10 h-10 ${config.bgColor} dark:bg-gray-700 rounded-xl flex items-center justify-center cursor-help`}
                            >
                              <Icon className={`w-5 h-5 ${config.color}`} />
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Módulo de {config.title.replace("Metas de ", "")}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      <CardTitle className={`text-xl ${config.color}`}>{config.title}</CardTitle>
                    </div>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            onClick={() => setShowMetaDialog(true)}
                            className="bg-blue-600 hover:bg-blue-700 hover:scale-105 transition-all duration-200"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Nova Meta
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Criar uma nova meta para este módulo</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <Select value={selectedModule} onValueChange={(value: Module) => setSelectedModule(value)}>
                    <SelectTrigger
                      className="w-full hover:bg-blue-50/30 dark:hover:bg-gray-700 transition-colors duration-200 border"
                      style={{ borderColor: "#D1D5DB" }}
                    >
                      <SelectValue placeholder="Selecione um módulo" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(moduleConfig).map(([key, config]) => {
                        const ModuleIcon = config.icon
                        return (
                          <SelectItem
                            key={key}
                            value={key}
                            className="hover:bg-blue-50/50 dark:hover:bg-gray-700 transition-colors duration-200"
                          >
                            <div className="flex items-center gap-2">
                              <ModuleIcon className="w-4 h-4" />
                              {config.title}
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </CardHeader>
              </Card>

              {/* Enhanced Search */}
              {currentMetas.length > 0 && (
                <EnhancedSearch
                  placeholder="Pesquisar metas..."
                  onSearch={handleSearch}
                  filterOptions={[
                    {
                      key: "status",
                      label: "Status",
                      options: [
                        { value: "ativa", label: "Ativa" },
                        { value: "concluida", label: "Concluída" },
                        { value: "pausada", label: "Pausada" },
                      ],
                    },
                  ]}
                  showDateFilter={true}
                  className="mb-6"
                />
              )}

              {/* Metas List */}
              <Card
                className="shadow-lg border hover:shadow-xl transition-shadow duration-300 dark:bg-gray-800"
                style={{ borderColor: "#D1D5DB" }}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-800 dark:text-gray-200">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    Metas do Módulo
                    {displayMetas.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {displayMetas.length}
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {displayMetas.length > 0 ? (
                    <div className="space-y-4">
                      {displayMetas.map((meta) => {
                        const progress = calculateProgress(meta.valorAtual, meta.valorMeta)
                        const StatusIcon = getStatusIcon(meta.status)
                        const progressColor = getProgressColor(progress)

                        return (
                          <Card
                            key={meta.id}
                            className="border shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer dark:bg-gray-700"
                            style={{ borderColor: "#D1D5DB" }}
                          >
                            <CardContent className="p-6">
                              <div className="flex justify-between items-start mb-4">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">{meta.titulo}</h3>
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <StatusIcon className="w-4 h-4 text-gray-500" />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          <p>Status: {meta.status}</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  </div>
                                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">
                                    {meta.descricao}
                                  </p>
                                  <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <Calendar className="w-3 h-3" />
                                    <span>Prazo: {meta.dataFim.toLocaleDateString()}</span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge className={`${getStatusColor(meta.status)} text-white`}>{meta.status}</Badge>
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="text-red-500 hover:text-red-700"
                                        onClick={() => setMetaToDeleteId(meta.id)}
                                      >
                                        <Trash2 className="w-4 h-4" />
                                        <span className="sr-only">Eliminar meta</span>
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Tem certeza de que deseja eliminar a meta &quot;{meta.titulo}&quot;? Esta ação
                                          não pode ser desfeita.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                        <AlertDialogAction
                                          onClick={handleDeleteMeta}
                                          className="bg-red-500 hover:bg-red-600"
                                        >
                                          Eliminar
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </div>
                              </div>

                              <div className="space-y-3">
                                <div className="flex justify-between items-center text-sm">
                                  <span className="text-gray-600 dark:text-gray-400">Progresso</span>
                                  <span className="font-medium text-gray-800 dark:text-gray-200 tabular-nums">
                                    {selectedModule === "Caixa" ||
                                    selectedModule === "Fornecedores" ||
                                    selectedModule === "Transferencias" ||
                                    selectedModule === "Pagamentos" ? (
                                      <>
                                        Kz{" "}
                                        <AnimatedCounter value={meta.valorAtual} duration={1500} formatAsUnits={true} />{" "}
                                        / Kz{" "}
                                        <AnimatedCounter value={meta.valorMeta} duration={1500} formatAsUnits={true} />
                                      </>
                                    ) : (
                                      <>
                                        <AnimatedCounter value={meta.valorAtual} duration={1500} /> /{" "}
                                        <AnimatedCounter value={meta.valorMeta} duration={1500} />
                                        {selectedModule === "Estoque" && meta.titulo.includes("Rotatividade")
                                          ? "%"
                                          : ""}
                                      </>
                                    )}
                                  </span>
                                </div>

                                {/* Enhanced Progress Bar */}
                                <div className="relative">
                                  <Progress value={progress} className="h-3 bg-gray-200 dark:bg-gray-600" />
                                  <div
                                    className={`absolute top-0 left-0 h-3 rounded-full transition-all duration-1000 ease-out ${progressColor}`}
                                    style={{ width: `${progress}%` }}
                                  />
                                  {progress >= 25 && (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                      <span className="text-xs font-medium text-white drop-shadow-sm">
                                        {progress.toFixed(1)}%
                                      </span>
                                    </div>
                                  )}
                                </div>

                                <div className="flex justify-between items-center">
                                  <span
                                    className={`text-sm font-medium ${
                                      progress >= 100
                                        ? "text-emerald-600"
                                        : progress >= 75
                                          ? "text-blue-600"
                                          : progress >= 50
                                            ? "text-yellow-600"
                                            : "text-red-600"
                                    }`}
                                  >
                                    <AnimatedCounter
                                      value={progress}
                                      duration={2000}
                                      decimals={1}
                                      suffix="% concluído"
                                    />
                                  </span>

                                  {progress >= 100 && (
                                    <div className="flex items-center gap-1 text-emerald-600">
                                      <Trophy className="w-4 h-4" />
                                      <span className="text-xs font-medium">Meta Alcançada!</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )
                      })}
                    </div>
                  ) : (
                    <EmptyState
                      icon={Icon}
                      title="Nenhuma meta definida"
                      description={`Crie sua primeira meta para ${config.title.replace("Metas de ", "").toLowerCase()} e comece a acompanhar seu progresso de forma visual e organizada.`}
                      actionLabel="Criar Meta"
                      onAction={() => setShowMetaDialog(true)}
                    />
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="metas" />
      </div>

      {/* Meta Dialog */}
      <MetaDialog
        open={showMetaDialog}
        onOpenChange={setShowMetaDialog}
        onSubmit={handleMetaSubmit}
        modulo={selectedModule}
      />
    </div>
  )
}
