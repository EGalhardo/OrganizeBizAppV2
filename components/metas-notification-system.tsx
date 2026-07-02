"use client"

import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { metasService } from "@/lib/metas-service"

interface MetasNotificationSystemProps {
  userId?: string
}

export function MetasNotificationSystem({ userId }: MetasNotificationSystemProps) {
  const { toast } = useToast()
  const [checkedMetas, setCheckedMetas] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!userId) return

    const checkMetasProgress = async () => {
      try {
        const modules = ["Caixa", "Estoque", "Clientes", "Fornecedores", "Transferencias", "Pagamentos"]

        for (const module of modules) {
          const metas = await metasService.getMetasByModule(module)

          metas.forEach((meta) => {
            const progress = (meta.valorAtual / meta.valorMeta) * 100
            const metaKey = `${meta.id}-${Math.floor(progress)}`

            // Check if meta is completed and not already notified
            if (progress >= 100 && meta.status === "Concluida" && !checkedMetas.has(metaKey)) {
              toast({
                title: "🎉 Meta Alcançada!",
                description: `Parabéns! Você atingiu a meta "${meta.titulo}" no módulo ${meta.modulo}.`,
                variant: "success",
                duration: 8000,
              })

              setCheckedMetas((prev) => new Set(prev).add(metaKey))
            }

            // Check for milestone notifications (75%, 90%)
            else if (progress >= 75 && progress < 100 && !checkedMetas.has(`${meta.id}-75`)) {
              const milestone = progress >= 90 ? 90 : 75
              const icon = milestone === 90 ? "🔥" : "⚡"

              toast({
                title: `${icon} Quase lá!`,
                description: `Você está a ${milestone}% da meta "${meta.titulo}". Continue assim!`,
                variant: "default",
                duration: 6000,
              })

              setCheckedMetas((prev) => new Set(prev).add(`${meta.id}-${milestone}`))
            }
          })
        }
      } catch (error) {
        console.error("Erro ao verificar progresso das metas:", error)
      }
    }

    // Check immediately and then every 5 minutes
    checkMetasProgress()
    const interval = setInterval(checkMetasProgress, 5 * 60 * 1000)

    return () => clearInterval(interval)
  }, [userId, toast, checkedMetas])

  return null // This component doesn't render anything visible
}
