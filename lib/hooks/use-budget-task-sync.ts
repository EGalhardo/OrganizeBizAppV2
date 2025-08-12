"use client"

import { useEffect } from "react"
import { useAuth } from "@/lib/contexts/app-context"
import { usePageData } from "./use-page-data"
import { dataSyncManager } from "@/lib/utils/data-sync"

export function useBudgetTaskSync() {
  const { user } = useAuth()

  const { addItem: addTask } = usePageData({
    table: "tasks",
    select: "*",
  })

  const { updateItem: updateBudget } = usePageData({
    table: "budgets",
    select: "*",
  })

  useEffect(() => {
    // Sincronizar dados entre orçamentos e tarefas
    const handleBudgetTaskSync = async (syncEvent: any) => {
      const { action, budget, task } = syncEvent.detail

      if (action === "budget_sent" && budget) {
        // Quando orçamento é enviado, criar tarefa de acompanhamento
        await addTask({
          title: `Acompanhar orçamento ${budget.id}`,
          description: `Fazer follow-up do orçamento enviado para ${budget.client_name}`,
          assigned_to: user?.id,
          due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 dias
          priority: "medium",
          status: "pending",
          task_type: "budget_followup",
          related_budget_id: budget.id,
        })
      }

      if (action === "task_completed" && task?.related_budget_id) {
        // Quando tarefa relacionada a orçamento é concluída, atualizar status do orçamento
        const taskType = task.task_type
        if (taskType === "budget_followup") {
          await updateBudget(task.related_budget_id, {
            followup_completed: true,
            last_followup_date: new Date().toISOString(),
          })
        }
      }

      if (action === "budget_approved" && budget) {
        // Quando orçamento é aprovado, criar tarefas de execução
        await addTask({
          title: `Executar projeto - ${budget.client_name}`,
          description: `Iniciar execução do projeto aprovado no orçamento ${budget.id}`,
          assigned_to: user?.id,
          due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 dias
          priority: "high",
          status: "pending",
          task_type: "project_execution",
          related_budget_id: budget.id,
        })
      }
    }

    // Escutar mudanças nos orçamentos e tarefas
    const unsubscribe = dataSyncManager.onPageDataSync(handleBudgetTaskSync)

    return unsubscribe
  }, [addTask, updateBudget, user])

  // Função para criar tarefa a partir de orçamento
  const createTaskFromBudget = async (budgetId: string, taskType: string, customData?: any) => {
    try {
      const taskData = {
        title: customData?.title || `Tarefa relacionada ao orçamento ${budgetId}`,
        description: customData?.description || "Tarefa criada automaticamente",
        assigned_to: customData?.assignedTo || user?.id,
        due_date: customData?.dueDate || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        priority: customData?.priority || "medium",
        status: "pending",
        task_type: taskType,
        related_budget_id: budgetId,
      }

      const task = await addTask(taskData)

      // Sincronizar dados
      dataSyncManager.syncPageData("tasks", ["tarefas-agendadas", "orcamento"], {
        action: "task_created_from_budget",
        task,
        budgetId,
      })

      return task
    } catch (error) {
      console.error("Erro ao criar tarefa a partir de orçamento:", error)
      return null
    }
  }

  // Função para atualizar orçamento a partir de tarefa
  const updateBudgetFromTask = async (taskId: string, budgetId: string, updates: any) => {
    try {
      await updateBudget(budgetId, updates)

      // Sincronizar dados
      dataSyncManager.syncPageData("budgets", ["orcamento", "tarefas-agendadas"], {
        action: "budget_updated_from_task",
        taskId,
        budgetId,
        updates,
      })

      return true
    } catch (error) {
      console.error("Erro ao atualizar orçamento a partir de tarefa:", error)
      return false
    }
  }

  return {
    createTaskFromBudget,
    updateBudgetFromTask,
  }
}
