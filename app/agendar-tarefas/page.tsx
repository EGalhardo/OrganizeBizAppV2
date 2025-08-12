"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Clock, User, FileText, AlertCircle, MessageSquare, CheckCircle } from "lucide-react"
import { useAuth, useBusiness } from "@/lib/contexts/app-context"
import { usePageData } from "@/lib/hooks/use-page-data"
import { toast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { dataSyncManager } from "@/lib/utils/data-sync"

export default function AgendarTarefasPage() {
  const router = useRouter()
  const { user, userProfile } = useAuth()
  const { businessData, updateBusinessData } = useBusiness()

  const [formData, setFormData] = useState({
    funcionario: "",
    descricao: "",
    dataInicio: "",
    horaInicio: "",
    dataTermino: "",
    horaTermino: "",
    prioridade: "",
    observacoes: "",
    relatedBudgetId: "",
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  const { addItem: addTask } = usePageData({
    table: "tasks",
    select: "*",
  })

  const { data: employees } = usePageData({
    table: "employees",
    select: "*",
  })

  const { data: budgets } = usePageData({
    table: "budgets",
    select: "id, client_name, status",
    filters: { status: "sent" },
  })

  const { addItem: addTaskHistory } = usePageData({
    table: "task_history",
    select: "*",
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para agendar tarefas.",
        variant: "destructive",
      })
      return
    }

    if (!formData.funcionario || !formData.descricao || !formData.dataInicio || !formData.horaInicio) {
      toast({
        title: "Campos Obrigatórios",
        description: "Preencha todos os campos obrigatórios.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const startDateTime = new Date(`${formData.dataInicio}T${formData.horaInicio}`)
      const endDateTime =
        formData.dataTermino && formData.horaTermino
          ? new Date(`${formData.dataTermino}T${formData.horaTermino}`)
          : new Date(startDateTime.getTime() + 60 * 60 * 1000) // 1 hora depois se não especificado

      const newTask = await addTask({
        title: `Tarefa para ${formData.funcionario}`,
        description: formData.descricao,
        assigned_to: formData.funcionario,
        created_by: user.id,
        start_date: startDateTime.toISOString(),
        due_date: endDateTime.toISOString(),
        priority: formData.prioridade || "medium",
        status: "pending",
        task_type: "manual",
        notes: formData.observacoes,
        related_budget_id: formData.relatedBudgetId || null,
      })

      await addTaskHistory({
        task_id: newTask.id,
        action_type: "created",
        description: `Tarefa criada e atribuída a ${formData.funcionario}`,
        assigned_to: formData.funcionario,
        priority: formData.prioridade,
      })

      dataSyncManager.syncPageData("tasks", ["agendar-tarefas", "tarefas-agendadas", "orcamento"], {
        action: "task_created",
        task: newTask,
        relatedBudget: formData.relatedBudgetId,
      })

      // Atualizar dados de negócio
      updateBusinessData({
        totalTasks: (businessData.totalTasks || 0) + 1,
        pendingTasks: (businessData.pendingTasks || 0) + 1,
      })

      toast({
        title: "Tarefa Agendada!",
        description: `Tarefa criada com sucesso para ${formData.funcionario}.`,
      })

      // Resetar formulário
      setFormData({
        funcionario: "",
        descricao: "",
        dataInicio: "",
        horaInicio: "",
        dataTermino: "",
        horaTermino: "",
        prioridade: "",
        observacoes: "",
        relatedBudgetId: "",
      })

      // Redirecionar para tarefas agendadas
      setTimeout(() => {
        router.push("/tarefas-agendadas")
      }, 1500)
    } catch (error) {
      console.error("Erro ao agendar tarefa:", error)
      toast({
        title: "Erro",
        description: "Erro ao agendar tarefa. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-600 bg-red-50 border-red-200"
      case "medium":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "low":
        return "text-green-600 bg-green-50 border-green-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <TopHeader title="Agendar Tarefas" />

      <div className="flex">
        <div className="hidden lg:block">
          <Sidebar activeTab="agendar-tarefas" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <div className="space-y-6">
            {/* Header Section */}
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg mb-4">
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900">Agendar Nova Tarefa</h1>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Organize e agende tarefas para sua equipe de forma eficiente
              </p>
            </div>

            {/* Form Card */}
            <Card className="shadow-xl border border-gray-300 bg-white/80 backdrop-blur-sm hover:shadow-2xl transition-shadow duration-300">
              <CardHeader className="bg-[#2563eb]">
                <CardTitle className="text-xl text-white flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Detalhes da Tarefa
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Funcionário */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="funcionario"
                      className="text-base font-semibold text-gray-700 flex items-center gap-2"
                    >
                      <User className="w-4 h-4 text-blue-500" />
                      Funcionário *
                    </Label>
                    <Select
                      value={formData.funcionario}
                      onValueChange={(value) => handleInputChange("funcionario", value)}
                    >
                      <SelectTrigger className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl">
                        <SelectValue placeholder="Selecione o funcionário" />
                      </SelectTrigger>
                      <SelectContent>
                        {employees.map((employee) => (
                          <SelectItem key={employee.id} value={employee.id}>
                            {employee.name} - {employee.department}
                          </SelectItem>
                        ))}
                        {employees.length === 0 && (
                          <>
                            <SelectItem value="joao">João Silva - Vendas</SelectItem>
                            <SelectItem value="maria">Maria Santos - Atendimento</SelectItem>
                            <SelectItem value="pedro">Pedro Costa - Estoque</SelectItem>
                            <SelectItem value="ana">Ana Oliveira - Financeiro</SelectItem>
                          </>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Orçamento Relacionado */}
                  {budgets.length > 0 && (
                    <div className="space-y-2">
                      <Label
                        htmlFor="relatedBudgetId"
                        className="text-base font-semibold text-gray-700 flex items-center gap-2"
                      >
                        <FileText className="w-4 h-4 text-purple-500" />
                        Orçamento Relacionado (Opcional)
                      </Label>
                      <Select
                        value={formData.relatedBudgetId}
                        onValueChange={(value) => handleInputChange("relatedBudgetId", value)}
                      >
                        <SelectTrigger className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl">
                          <SelectValue placeholder="Selecione um orçamento (opcional)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Nenhum orçamento</SelectItem>
                          {budgets.map((budget) => (
                            <SelectItem key={budget.id} value={budget.id}>
                              {budget.client_name} - {budget.id}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Descrição da Tarefa */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="descricao"
                      className="text-base font-semibold text-gray-700 flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4 text-green-500" />
                      Descrição da Tarefa *
                    </Label>
                    <Textarea
                      id="descricao"
                      placeholder="Descreva a tarefa a ser realizada..."
                      value={formData.descricao}
                      onChange={(e) => handleInputChange("descricao", e.target.value)}
                      className="min-h-[100px] border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl resize-none"
                      required
                    />
                  </div>

                  {/* Data e Hora */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Data e Hora de Início */}
                    <div className="space-y-4">
                      <Label className="text-base font-semibold text-gray-700 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-purple-500" />
                        Data e Hora de Início *
                      </Label>
                      <div className="space-y-3">
                        <Input
                          type="date"
                          value={formData.dataInicio}
                          onChange={(e) => handleInputChange("dataInicio", e.target.value)}
                          className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl"
                          required
                        />
                        <Input
                          type="time"
                          value={formData.horaInicio}
                          onChange={(e) => handleInputChange("horaInicio", e.target.value)}
                          className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl"
                          required
                        />
                      </div>
                    </div>

                    {/* Data e Hora de Término */}
                    <div className="space-y-4">
                      <Label className="text-base font-semibold text-gray-700 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-orange-500" />
                        Data e Hora de Término
                      </Label>
                      <div className="space-y-3">
                        <Input
                          type="date"
                          value={formData.dataTermino}
                          onChange={(e) => handleInputChange("dataTermino", e.target.value)}
                          className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl"
                        />
                        <Input
                          type="time"
                          value={formData.horaTermino}
                          onChange={(e) => handleInputChange("horaTermino", e.target.value)}
                          className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Prioridade */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="prioridade"
                      className="text-base font-semibold text-gray-700 flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-red-500" />
                      Prioridade
                    </Label>
                    <Select
                      value={formData.prioridade}
                      onValueChange={(value) => handleInputChange("prioridade", value)}
                    >
                      <SelectTrigger className={`h-12 rounded-xl ${getPriorityColor(formData.prioridade)}`}>
                        <SelectValue placeholder="Selecione a prioridade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high" className="text-red-600">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                            Alta Prioridade
                          </div>
                        </SelectItem>
                        <SelectItem value="medium" className="text-yellow-600">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                            Média Prioridade
                          </div>
                        </SelectItem>
                        <SelectItem value="low" className="text-green-600">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            Baixa Prioridade
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Observações */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="observacoes"
                      className="text-base font-semibold text-gray-700 flex items-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4 text-indigo-500" />
                      Observações
                    </Label>
                    <Textarea
                      id="observacoes"
                      placeholder="Informações adicionais sobre a tarefa..."
                      value={formData.observacoes}
                      onChange={(e) => handleInputChange("observacoes", e.target.value)}
                      className="min-h-[80px] border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-14 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Calendar className="w-5 h-5 mr-2" />
                      {isSubmitting ? "Agendando..." : "Agendar Tarefa"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              <Card className="border border-gray-300 bg-[#2563eb] shadow-md hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4 text-center">
                  <Calendar className="w-8 h-8 text-white mx-auto mb-2" />
                  <h3 className="font-semibold text-white">Agendamento</h3>
                  <p className="text-sm text-white">Organize tarefas por data</p>
                </CardContent>
              </Card>

              <Card className="border border-gray-300 bg-[#16a34a] shadow-md hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4 text-center">
                  <User className="w-8 h-8 text-white mx-auto mb-2" />
                  <h3 className="font-semibold text-white">Equipe</h3>
                  <p className="text-sm text-white">Atribua a funcionários</p>
                </CardContent>
              </Card>

              <Card className="border border-gray-300 bg-[#9333ea] shadow-md hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4 text-center">
                  <AlertCircle className="w-8 h-8 text-white mx-auto mb-2" />
                  <h3 className="font-semibold text-white">Prioridade</h3>
                  <p className="text-sm text-white">Defina importância</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>

      <div className="lg:hidden">
        <BottomNav />
      </div>
    </div>
  )
}
