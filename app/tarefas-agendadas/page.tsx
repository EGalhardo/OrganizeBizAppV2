"use client"

import { useState, useEffect } from "react"
import { CalendarIcon, Plus, Clock, ChevronLeft, ChevronRight, Trash2, CheckCircle2, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TarefasAgendadasDialog } from "@/components/dialogs/tarefas-agendadas-dialog"
import type { TarefaAgendada } from "@/lib/types"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useIsMobile } from "@/hooks/use-mobile"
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
import { toast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { dataSyncManager } from "@/lib/utils/data-sync"
import { format } from "date-fns"

export default function TarefasAgendadasPage() {
  const isMobile = useIsMobile()
  const router = useRouter()
  const { user } = useAuth()
  const { businessData, updateBusinessData } = useBusiness()

  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date().getDate())
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [dialogTasks, setDialogTasks] = useState<TarefaAgendada[]>([])
  const [taskToDeleteId, setTaskToDeleteId] = useState<string | null>(null)

  const {
    data: tasks,
    updateItem: updateTask,
    deleteItem: deleteTask,
    loading,
  } = usePageData({
    table: "tasks",
    select: "*",
    orderBy: { column: "start_date", ascending: true },
  })

  const { addItem: addTaskHistory } = usePageData({
    table: "task_history",
    select: "*",
  })

  const { data: budgets } = usePageData({
    table: "budgets",
    select: "id, client_name",
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (tasks.length > 0) {
      const completedTasks = tasks.filter((task) => task.status === "completed").length
      const pendingTasks = tasks.filter((task) => task.status === "pending").length
      const overdueTasks = tasks.filter((task) => {
        const dueDate = new Date(task.due_date)
        return task.status !== "completed" && dueDate < new Date()
      }).length

      updateBusinessData({
        totalTasks: tasks.length,
        completedTasks,
        pendingTasks,
        overdueTasks,
      })
    }
  }, [tasks, updateBusinessData])

  const handleDeleteTask = async (id: string) => {
    try {
      await deleteTask(id)

      await addTaskHistory({
        task_id: id,
        action_type: "deleted",
        description: "Tarefa excluída",
      })

      dataSyncManager.syncPageData("tasks", ["tarefas-agendadas", "agendar-tarefas"], {
        action: "task_deleted",
        taskId: id,
      })

      toast({
        title: "Tarefa Excluída!",
        description: "A tarefa foi excluída com sucesso.",
        variant: "destructive",
      })
      setTaskToDeleteId(null)
    } catch (error) {
      console.error("Erro ao excluir tarefa:", error)
      toast({
        title: "Erro",
        description: "Erro ao excluir tarefa. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleCompleteTask = async (taskId: string) => {
    try {
      await updateTask(taskId, {
        status: "completed",
        completed_at: new Date().toISOString(),
      })

      await addTaskHistory({
        task_id: taskId,
        action_type: "completed",
        description: "Tarefa marcada como concluída",
      })

      dataSyncManager.syncPageData("tasks", ["tarefas-agendadas", "orcamento"], {
        action: "task_completed",
        taskId,
      })

      toast({
        title: "Tarefa Concluída!",
        description: "A tarefa foi marcada como concluída.",
      })
    } catch (error) {
      console.error("Erro ao completar tarefa:", error)
      toast({
        title: "Erro",
        description: "Erro ao completar tarefa. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  // Filtrar tarefas para a data selecionada
  const tasksForSelectedDate = tasks.filter((task) => {
    const taskDate = new Date(task.start_date)
    const selectedDateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDate)
    return (
      taskDate.getDate() === selectedDateObj.getDate() &&
      taskDate.getMonth() === selectedDateObj.getMonth() &&
      taskDate.getFullYear() === selectedDateObj.getFullYear()
    )
  })

  // Obter datas com tarefas agendadas
  const scheduledDates = Array.from(
    new Set(
      tasks
        .filter((task) => {
          const taskDate = new Date(task.start_date)
          return taskDate.getMonth() === currentDate.getMonth() && taskDate.getFullYear() === currentDate.getFullYear()
        })
        .map((task) => new Date(task.start_date).getDate()),
    ),
  )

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
    const months = [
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
    return `${selectedDate} de ${months[currentDate.getMonth()]}, ${currentDate.getFullYear()}`
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "in_progress":
        return "bg-blue-100 text-blue-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "overdue":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleTaskCardClick = (employeeName: string) => {
    const tasksForEmployee = tasksForSelectedDate.filter((task) => task.assigned_to === employeeName)
    setDialogTasks(tasksForEmployee)
    setIsDialogOpen(true)
  }

  const getBudgetName = (budgetId: string) => {
    const budget = budgets.find((b) => b.id === budgetId)
    return budget ? budget.client_name : null
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <TopHeader title="Tarefas Agendadas" />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando tarefas...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <TopHeader title="Tarefas Agendadas" />

      <div className="flex">
        <div className="hidden lg:block">
          <Sidebar activeTab="tarefas-agendadas" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <div className="space-y-6">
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
                <Button onClick={() => router.push("/agendar-tarefas")} className="bg-blue-500 hover:bg-blue-600">
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Tarefa
                </Button>
              </div>

              {/* Tasks List */}
              <div className="space-y-3">
                {tasksForSelectedDate.map((task) => (
                  <Card
                    key={task.id}
                    className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow duration-200"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-2" onClick={() => handleTaskCardClick(task.assigned_to)}>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-semibold text-gray-900">{task.title}</h4>
                            <Badge variant="secondary" className={getPriorityColor(task.priority)}>
                              {task.priority === "high" ? "Alta" : task.priority === "medium" ? "Média" : "Baixa"}
                            </Badge>
                            <Badge variant="outline" className={getStatusColor(task.status)}>
                              {task.status === "completed"
                                ? "Concluída"
                                : task.status === "in_progress"
                                  ? "Em Andamento"
                                  : task.status === "pending"
                                    ? "Pendente"
                                    : "Atrasada"}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 leading-relaxed">{task.description}</p>
                          {task.related_budget_id && (
                            <div className="flex items-center gap-1 text-xs text-blue-600">
                              <FileText className="h-3 w-3" />
                              Orçamento: {getBudgetName(task.related_budget_id)}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 font-medium">
                            <Clock className="h-3 w-3 mr-1" />
                            {format(new Date(task.start_date), "HH:mm")}
                          </Badge>
                          <div className="flex gap-1">
                            {task.status !== "completed" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-green-500 hover:bg-green-50 hover:text-green-600"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleCompleteTask(task.id)
                                }}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </Button>
                            )}
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-red-500 hover:bg-red-50 hover:text-red-600"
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
                                  <AlertDialogAction onClick={() => taskToDeleteId && handleDeleteTask(taskToDeleteId)}>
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

              {/* Empty State */}
              {tasksForSelectedDate.length === 0 && (
                <Card className="border-dashed border-2 border-gray-200 hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-8 text-center">
                    <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma tarefa agendada</h3>
                    <p className="text-gray-500 mb-4">Não há tarefas agendadas para esta data.</p>
                    <Button onClick={() => router.push("/agendar-tarefas")} className="bg-blue-500 hover:bg-blue-600">
                      <Plus className="h-4 w-4 mr-2" />
                      Agendar Tarefa
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-[#2563eb] border-0 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-white mb-1">{scheduledDates.length}</div>
                  <div className="text-sm text-white">Dias com Tarefas</div>
                </CardContent>
              </Card>

              <Card className="bg-[#16a34a] border-0 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-white mb-1">{tasksForSelectedDate.length}</div>
                  <div className="text-sm text-white">Tarefas Hoje</div>
                </CardContent>
              </Card>

              <Card className="bg-[#9333ea] border-0 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-white mb-1">
                    {new Set(tasksForSelectedDate.map((t) => t.assigned_to)).size}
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
  )
}
