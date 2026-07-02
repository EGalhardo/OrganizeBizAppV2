"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  CalendarIcon,
  Plus,
  Clock,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Search,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Calendar,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TarefasAgendadasDialog } from "@/components/dialogs/tarefas-agendadas-dialog"
import type { TarefaAgendada } from "@/lib/types"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useIsMobile } from "@/hooks/use-mobile"
import { supabase } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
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
import { ProtectedRoute } from "@/components/auth-guard"

export default function TarefasAgendadasPage() {
  const isMobile = useIsMobile()
  const { toast } = useToast()
  const router = useRouter()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date().getDate())
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [dialogTasks, setDialogTasks] = useState<TarefaAgendada[]>([])
  const [taskToDeleteId, setTaskToDeleteId] = useState<number | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("todos")
  const [priorityFilter, setPriorityFilter] = useState("todas")
  const [loading, setLoading] = useState(true)

  const [tasks, setTasks] = useState<TarefaAgendada[]>([])

  useEffect(() => {
    window.scrollTo(0, 0)
    loadTasks()
  }, [])

  const loadTasks = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from("tarefas_agendadas")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) throw error

      const transformedTasks = (data || []).map((task: any, index: number) => ({
        id: task.id || index + 1,
        employee: task.titulo || `Tarefa ${index + 1}`,
        department: "Geral",
        time: task.hora_agendada ? task.hora_agendada.substring(0, 5) : "09:00",
        description: task.descricao || task.titulo || "Descrição não disponível",
        priority: task.prioridade || "media",
        status: task.status || "pendente",
        data_inicio: task.data_agendada || new Date().toISOString().split("T")[0],
        data_termino: task.data_agendada || new Date().toISOString().split("T")[0],
        lembrete_ativo: false,
        recorrencia: null,
      }))

      setTasks(transformedTasks)
    } catch (error) {
      console.error("Erro ao carregar tarefas:", error)
      toast({
        title: "Erro",
        description: "Erro ao carregar tarefas. Usando dados de exemplo.",
        variant: "destructive",
      })
      const today = new Date().toISOString().split("T")[0]
      setTasks([
        {
          id: 1,
          employee: "Monica",
          department: "Caixa",
          time: "9:00",
          description: "Verificação entrada e saída de caixa e enviar o relatório completo para área de R.H.",
          priority: "alta",
          status: "pendente",
          data_inicio: today,
          data_termino: today,
        },
        {
          id: 2,
          employee: "Pedro",
          department: "Estoque",
          time: "10:00",
          description: "Verificação entrada e saída de estoque e organização dos produtos.",
          priority: "media",
          status: "em_andamento",
          data_inicio: today,
          data_termino: today,
        },
        {
          id: 3,
          employee: "Ana",
          department: "Clientes",
          time: "14:00",
          description: "Atendimento aos clientes e resolução de pendências.",
          priority: "alta",
          status: "concluida",
          data_inicio: today,
          data_termino: today,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const formatTaskTime = (dataAgendada: string, horaAgendada?: string) => {
    const data = new Date(dataAgendada)

    if (horaAgendada) {
      return horaAgendada.substring(0, 5) // Format HH:MM from HH:MM:SS
    }

    return data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  }

  const handleDeleteTask = async (id: number) => {
    try {
      const { error } = await supabase.from("tarefas_agendadas").delete().eq("id", id)

      if (error) throw error

      setTasks(tasks.filter((task) => task.id !== id))
      setTaskToDeleteId(null)

      toast({
        title: "Sucesso",
        description: "Tarefa eliminada com sucesso!",
      })
    } catch (error) {
      console.error("Erro ao eliminar tarefa:", error)
      toast({
        title: "Erro",
        description: "Erro ao eliminar tarefa. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleStatusChange = async (taskId: number, newStatus: string) => {
    try {
      const { error } = await supabase.from("tarefas_agendadas").update({ status: newStatus }).eq("id", taskId)

      if (error) throw error

      setTasks(tasks.map((task) => (task.id === taskId ? { ...task, status: newStatus } : task)))

      toast({
        title: "Sucesso",
        description: "Status da tarefa atualizado!",
      })
    } catch (error) {
      console.error("Erro ao atualizar status:", error)
      toast({
        title: "Erro",
        description: "Erro ao atualizar status da tarefa.",
        variant: "destructive",
      })
    }
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.employee.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "todos" || task.status === statusFilter
    const matchesPriority = priorityFilter === "todas" || task.priority === priorityFilter

    return matchesSearch && matchesStatus && matchesPriority
  })

  const scheduledDates = Array.from(
    new Set(
      tasks
        .map((task) => {
          if (task.data_inicio) {
            const date = new Date(task.data_inicio)
            return date.getDate()
          }
          return null
        })
        .filter(Boolean),
    ),
  )

  const tasksForSelectedDate = filteredTasks.filter((task) => {
    if (task.data_inicio) {
      const taskDate = new Date(task.data_inicio)
      return (
        taskDate.getDate() === selectedDate &&
        taskDate.getMonth() === currentDate.getMonth() &&
        taskDate.getFullYear() === currentDate.getFullYear()
      )
    }
    return false
  })

  const monthNames = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ]

  const dayNames = ["D", "S", "T", "Q", "Q", "S", "S"]

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      const prevMonthDay = new Date(year, month, 0 - (startingDayOfWeek - 1 - i)).getDate()
      days.push({ day: prevMonthDay, isCurrentMonth: false })
    }

    // Add days of the current month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({ day, isCurrentMonth: true })
    }

    return days
  }

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const formatSelectedDate = () => {
    return `${selectedDate} de ${monthNames[currentDate.getMonth()]}, ${currentDate.getFullYear()}`
  }

  const getDepartmentColor = (department: string) => {
    switch (department.toLowerCase()) {
      case "caixa":
        return "bg-purple-100 text-purple-800"
      case "estoque":
        return "bg-blue-100 text-blue-800"
      case "clientes":
        return "bg-green-100 text-green-800"
      case "fornecedores":
        return "bg-orange-100 text-orange-800"
      case "transferencias":
        return "bg-indigo-100 text-indigo-800"
      case "pagamentos":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "concluida":
        return "bg-green-100 text-green-800 border-green-200"
      case "em_andamento":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "atrasada":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "concluida":
        return <CheckCircle2 className="h-3 w-3" />
      case "em_andamento":
        return <Clock className="h-3 w-3" />
      case "atrasada":
        return <AlertTriangle className="h-3 w-3" />
      default:
        return <Calendar className="h-3 w-3" />
    }
  }

  const handleTaskCardClick = (employeeName: string) => {
    const tasksForEmployee = tasks.filter((task) => task.employee === employeeName)
    setDialogTasks(tasksForEmployee)
    setIsDialogOpen(true)
  }

  const handleScheduleTask = () => {
    router.push("/agendar-tarefas")
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        <TopHeader title="Tarefas Agendadas" />

        <div className="flex">
          <div className="hidden lg:block">
            <Sidebar activeTab="tarefas-agendadas" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-6xl mx-auto">
            <div className="space-y-6">
              {/* Search and Filter Controls */}
              <Card className="shadow-lg border border-gray-200 bg-white">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <Input
                          placeholder="Buscar tarefas ou funcionários..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10 border-[#E5E7EB]"
                        />
                      </div>
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-full sm:w-48 border-[#E5E7EB]">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todos">Todos os Status</SelectItem>
                        <SelectItem value="pendente">Pendente</SelectItem>
                        <SelectItem value="em_andamento">Em Andamento</SelectItem>
                        <SelectItem value="concluida">Concluída</SelectItem>
                        <SelectItem value="atrasada">Atrasada</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                      <SelectTrigger className="w-full sm:w-48 border-[#E5E7EB]">
                        <SelectValue placeholder="Prioridade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todas">Todas as Prioridades</SelectItem>
                        <SelectItem value="alta">Alta</SelectItem>
                        <SelectItem value="media">Média</SelectItem>
                        <SelectItem value="baixa">Baixa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Calendar Card */}
              <Card className="shadow-lg border border-[#D1D5DB] bg-white/90 backdrop-blur-sm hover:shadow-xl transition-shadow duration-300">
                <CardContent className="p-6">
                  {/* Calendar Header */}
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-800">
                      {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                    </h2>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigateMonth("prev")}
                        className="h-8 w-8 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigateMonth("next")}
                        className="h-8 w-8 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Day Names */}
                  <div className="grid grid-cols-7 gap-1 mb-2">
                    {dayNames.map((day, index) => (
                      <div key={index} className="text-center text-sm font-medium text-gray-500 py-2">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7 gap-1">
                    {getDaysInMonth(currentDate).map((dateObj, index) => {
                      const isScheduled = dateObj.isCurrentMonth && scheduledDates.includes(dateObj.day)
                      const isSelected = dateObj.isCurrentMonth && dateObj.day === selectedDate

                      return (
                        <button
                          key={index}
                          onClick={() => dateObj.isCurrentMonth && setSelectedDate(dateObj.day)}
                          className={`
                          h-10 w-10 rounded-full text-sm font-medium transition-all duration-200
                          ${dateObj.isCurrentMonth ? "text-gray-900 hover:bg-blue-50" : "text-gray-400"}
                          ${isScheduled && !isSelected ? "bg-blue-500 text-white hover:bg-blue-600" : ""}
                          ${isSelected ? "bg-blue-600 text-white ring-2 ring-blue-200" : ""}
                        `}
                        >
                          {dateObj.day}
                        </button>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Selected Date and Tasks */}
              <div className="space-y-4">
                {/* Date Header */}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5 text-blue-500" />
                    {formatSelectedDate()}
                  </h3>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700">
                    {tasksForSelectedDate.length} tarefa{tasksForSelectedDate.length !== 1 ? "s" : ""}
                  </Badge>
                </div>

                {/* Tasks List */}
                {loading ? (
                  <Card className="border-dashed border-2 border-gray-200">
                    <CardContent className="p-8 text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                      <p className="text-gray-500">Carregando tarefas...</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {tasksForSelectedDate.map((task) => (
                      <Card
                        key={task.id}
                        className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow duration-200"
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 space-y-2" onClick={() => handleTaskCardClick(task.employee)}>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-semibold text-gray-900">{task.employee}</h4>
                                <Badge variant="secondary" className={getDepartmentColor(task.department)}>
                                  {task.department}
                                </Badge>
                                {task.status && (
                                  <Badge variant="outline" className={getStatusColor(task.status)}>
                                    {getStatusIcon(task.status)}
                                    <span className="ml-1 capitalize">{task.status.replace("_", " ")}</span>
                                  </Badge>
                                )}
                                {task.lembrete_ativo && (
                                  <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                                    <Bell className="h-3 w-3 mr-1" />
                                    Lembrete
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 leading-relaxed">{task.description}</p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 font-medium">
                                <Clock className="h-3 w-3 mr-1" />
                                {task.time}
                              </Badge>
                              <div className="flex gap-1">
                                {task.status !== "concluida" && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleStatusChange(
                                        task.id,
                                        task.status === "pendente" ? "em_andamento" : "concluida",
                                      )
                                    }}
                                    className="text-green-600 hover:bg-green-50 hover:text-green-700 h-8 px-2"
                                  >
                                    <CheckCircle2 className="h-4 w-4" />
                                  </Button>
                                )}
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="text-red-500 hover:bg-red-50 hover:text-red-600 h-8 px-2"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setTaskToDeleteId(task.id)
                                      }}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Tem certeza de que deseja eliminar esta tarefa? Esta ação não pode ser desfeita.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => taskToDeleteId && handleDeleteTask(taskToDeleteId)}
                                      >
                                        Eliminar
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Empty State */}
                {!loading && tasksForSelectedDate.length === 0 && (
                  <Card className="border-dashed border-2 border-gray-200 hover:shadow-lg transition-shadow duration-200 bg-white">
                    <CardContent className="p-8 text-center">
                      <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma tarefa agendada</h3>
                      <p className="text-gray-500 mb-4">Não há tarefas agendadas para esta data.</p>
                      <Button className="bg-blue-500 hover:bg-blue-600" onClick={handleScheduleTask}>
                        <Plus className="h-4 w-4 mr-2" />
                        Agendar Tarefa
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-[#2563eb] border-0 hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-white mb-1">{tasks.length}</div>
                    <div className="text-sm text-white">Total de Tarefas</div>
                  </CardContent>
                </Card>

                <Card className="bg-[#16a34a] border-0 hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-white mb-1">
                      {tasks.filter((t) => t.status === "concluida").length}
                    </div>
                    <div className="text-sm text-white">Concluídas</div>
                  </CardContent>
                </Card>

                <Card className="bg-[#f59e0b] border-0 hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-white mb-1">
                      {tasks.filter((t) => t.status === "em_andamento").length}
                    </div>
                    <div className="text-sm text-white">Em Andamento</div>
                  </CardContent>
                </Card>

                <Card className="bg-[#9333ea] border-0 hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-white mb-1">
                      {new Set(tasks.map((t) => t.employee)).size}
                    </div>
                    <div className="text-sm text-white">Funcionários</div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
        </div>

        <div className="lg:hidden">
          <BottomNav />
        </div>

        {/* O novo diálogo de Tarefas Agendadas */}
        <TarefasAgendadasDialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          tasks={dialogTasks}
          date={currentDate}
        />
      </div>
    </ProtectedRoute>
  )
}
