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
import { Calendar, Clock, User, FileText, AlertCircle, MessageSquare, CheckCircle, Bell, Repeat } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { supabase } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { ProtectedRoute } from "@/components/auth-guard"

export default function AgendarTarefasPage() {
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    funcionario: "",
    descricao: "",
    dataInicio: "",
    horaInicio: "",
    dataTermino: "",
    horaTermino: "",
    prioridade: "",
    observacoes: "",
    lembrete: false,
    tempoLembrete: "15",
    recorrencia: "nenhuma",
    categoria: "",
  })

  const [funcionarios, setFuncionarios] = useState<Array<{ id: string; nome: string }>>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    loadFuncionarios()
  }, [])

  const loadFuncionarios = async () => {
    try {
      const { data, error } = await supabase
        .from("trabalhadores")
        .select("id, nome")
        .eq("status", "ativo")
        .is("deleted_at", null)

      if (error) throw error
      setFuncionarios(data || [])
    } catch (error) {
      console.error("Erro ao carregar funcionários:", error)
      setFuncionarios([
        { id: "1", nome: "João Silva" },
        { id: "2", nome: "Maria Santos" },
        { id: "3", nome: "Pedro Costa" },
        { id: "4", nome: "Ana Oliveira" },
      ])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (!formData.funcionario || !formData.descricao || !formData.dataInicio || !formData.horaInicio) {
        toast({
          title: "Erro",
          description: "Por favor, preencha todos os campos obrigatórios.",
          variant: "destructive",
        })
        return
      }

      const tarefaData = {
        funcionario_id: formData.funcionario,
        titulo: formData.descricao.substring(0, 100), // First 100 chars as title
        descricao: formData.descricao,
        data_inicio: `${formData.dataInicio}T${formData.horaInicio}:00`,
        data_termino:
          formData.dataTermino && formData.horaTermino ? `${formData.dataTermino}T${formData.horaTermino}:00` : null,
        prioridade: formData.prioridade,
        categoria: formData.categoria || "geral",
        observacoes: formData.observacoes,
        lembrete_ativo: formData.lembrete,
        tempo_lembrete: formData.lembrete ? Number.parseInt(formData.tempoLembrete) : null,
        recorrencia: formData.recorrencia !== "nenhuma" ? formData.recorrencia : null,
        status: "pendente",
        criado_em: new Date().toISOString(),
      }

      const { error } = await supabase.from("tarefas").insert([tarefaData])

      if (error) throw error

      toast({
        title: "Sucesso",
        description: "Tarefa agendada com sucesso!",
      })

      setFormData({
        funcionario: "",
        descricao: "",
        dataInicio: "",
        horaInicio: "",
        dataTermino: "",
        horaTermino: "",
        prioridade: "",
        observacoes: "",
        lembrete: false,
        tempoLembrete: "15",
        recorrencia: "nenhuma",
        categoria: "",
      })
    } catch (error) {
      console.error("Erro ao agendar tarefa:", error)
      toast({
        title: "Erro",
        description: "Erro ao agendar tarefa. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "alta":
        return "text-red-600 bg-red-50 border-red-200"
      case "media":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "baixa":
        return "text-green-600 bg-green-50 border-green-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  return (
    <ProtectedRoute>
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
                          {funcionarios.map((funcionario) => (
                            <SelectItem key={funcionario.id} value={funcionario.id}>
                              {funcionario.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Categoria */}
                    <div className="space-y-2">
                      <Label className="text-base font-semibold text-gray-700 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-purple-500" />
                        Categoria
                      </Label>
                      <Select
                        value={formData.categoria}
                        onValueChange={(value) => handleInputChange("categoria", value)}
                      >
                        <SelectTrigger className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl">
                          <SelectValue placeholder="Selecione a categoria" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="caixa">Caixa</SelectItem>
                          <SelectItem value="estoque">Estoque</SelectItem>
                          <SelectItem value="clientes">Clientes</SelectItem>
                          <SelectItem value="fornecedores">Fornecedores</SelectItem>
                          <SelectItem value="transferencias">Transferências</SelectItem>
                          <SelectItem value="pagamentos">Pagamentos</SelectItem>
                          <SelectItem value="geral">Geral</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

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
                          />
                          <Input
                            type="time"
                            value={formData.horaInicio}
                            onChange={(e) => handleInputChange("horaInicio", e.target.value)}
                            className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl"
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
                        Prioridade *
                      </Label>
                      <Select
                        value={formData.prioridade}
                        onValueChange={(value) => handleInputChange("prioridade", value)}
                      >
                        <SelectTrigger className={`h-12 rounded-xl ${getPriorityColor(formData.prioridade)}`}>
                          <SelectValue placeholder="Selecione a prioridade" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="alta" className="text-red-600">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                              Alta Prioridade
                            </div>
                          </SelectItem>
                          <SelectItem value="media" className="text-yellow-600">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                              Média Prioridade
                            </div>
                          </SelectItem>
                          <SelectItem value="baixa" className="text-green-600">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                              Baixa Prioridade
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Configurações de Lembrete */}
                    <div className="space-y-4 p-4 bg-blue-50 rounded-xl border border-blue-200">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="lembrete"
                          checked={formData.lembrete}
                          onCheckedChange={(checked) => handleInputChange("lembrete", checked as boolean)}
                        />
                        <Label
                          htmlFor="lembrete"
                          className="text-base font-semibold text-gray-700 flex items-center gap-2"
                        >
                          <Bell className="w-4 h-4 text-blue-500" />
                          Ativar Lembrete
                        </Label>
                      </div>

                      {formData.lembrete && (
                        <div className="space-y-2">
                          <Label className="text-sm font-medium text-gray-600">Tempo de antecedência</Label>
                          <Select
                            value={formData.tempoLembrete}
                            onValueChange={(value) => handleInputChange("tempoLembrete", value)}
                          >
                            <SelectTrigger className="h-10 border-gray-200 focus:border-blue-500 rounded-lg">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="5">5 minutos antes</SelectItem>
                              <SelectItem value="15">15 minutos antes</SelectItem>
                              <SelectItem value="30">30 minutos antes</SelectItem>
                              <SelectItem value="60">1 hora antes</SelectItem>
                              <SelectItem value="1440">1 dia antes</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>

                    {/* Configurações de Recorrência */}
                    <div className="space-y-2">
                      <Label className="text-base font-semibold text-gray-700 flex items-center gap-2">
                        <Repeat className="w-4 h-4 text-purple-500" />
                        Recorrência
                      </Label>
                      <Select
                        value={formData.recorrencia}
                        onValueChange={(value) => handleInputChange("recorrencia", value)}
                      >
                        <SelectTrigger className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl">
                          <SelectValue placeholder="Selecione a recorrência" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="nenhuma">Não repetir</SelectItem>
                          <SelectItem value="diaria">Diariamente</SelectItem>
                          <SelectItem value="semanal">Semanalmente</SelectItem>
                          <SelectItem value="mensal">Mensalmente</SelectItem>
                          <SelectItem value="anual">Anualmente</SelectItem>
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
                        disabled={loading}
                        className="w-full h-14 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Calendar className="w-5 h-5 mr-2" />
                        {loading ? "Agendando..." : "Agendar Tarefa"}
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
    </ProtectedRoute>
  )
}
