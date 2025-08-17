"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { metasService } from "@/lib/metas-service"
import { Trophy, Target, Calendar, ArrowRight } from "lucide-react"
import type { Meta } from "@/lib/types"
import { useRouter } from "next/navigation"

export function MetasDashboardWidget() {
  const [recentMetas, setRecentMetas] = useState<Meta[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    loadRecentMetas()
  }, [])

  const loadRecentMetas = async () => {
    try {
      const modules = ["Caixa", "Estoque", "Clientes", "Fornecedores", "Transferencias", "Pagamentos"]
      const allMetas: Meta[] = []

      for (const module of modules) {
        const metas = await metasService.getMetasByModule(module)
        allMetas.push(...metas)
      }

      // Sort by progress (highest first) and take top 3
      const sortedMetas = allMetas
        .filter((meta) => meta.status === "Ativa")
        .sort((a, b) => {
          const progressA = (a.valorAtual / a.valorMeta) * 100
          const progressB = (b.valorAtual / b.valorMeta) * 100
          return progressB - progressA
        })
        .slice(0, 3)

      setRecentMetas(sortedMetas)
    } catch (error) {
      console.error("Erro ao carregar metas:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const calculateProgress = (atual: number, meta: number) => {
    return Math.min((atual / meta) * 100, 100)
  }

  const getProgressColor = (progress: number) => {
    if (progress >= 100) return "bg-emerald-500"
    if (progress >= 75) return "bg-blue-500"
    if (progress >= 50) return "bg-yellow-500"
    return "bg-red-500"
  }

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
    })
  }

  if (isLoading) {
    return (
      <Card className="shadow-lg border hover:shadow-xl transition-shadow duration-300">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-gray-800">
            <Target className="w-5 h-5 text-blue-500" />
            Metas em Progresso
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="shadow-lg border hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-gray-800">
            <Target className="w-5 h-5 text-blue-500" />
            Metas em Progresso
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/metas")}
            className="text-blue-600 hover:text-blue-700"
          >
            Ver todas
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {recentMetas.length > 0 ? (
          <div className="space-y-4">
            {recentMetas.map((meta) => {
              const progress = calculateProgress(meta.valorAtual, meta.valorMeta)
              const progressColor = getProgressColor(progress)

              return (
                <div key={meta.id} className="p-4 bg-gray-50 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-gray-800 text-sm">{meta.titulo}</h4>
                      <Badge variant="outline" className="text-xs">
                        {meta.modulo}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Calendar className="w-3 h-3" />
                      {formatDate(meta.dataFim)}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-600">Progresso</span>
                      <span className="font-medium text-gray-800">{progress.toFixed(1)}%</span>
                    </div>

                    <div className="relative">
                      <Progress value={progress} className="h-2 bg-gray-200" />
                      <div
                        className={`absolute top-0 left-0 h-2 rounded-full transition-all duration-500 ${progressColor}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    {progress >= 100 && (
                      <div className="flex items-center gap-1 text-emerald-600 text-xs">
                        <Trophy className="w-3 h-3" />
                        <span className="font-medium">Meta Alcançada!</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-6">
            <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Nenhuma meta ativa encontrada</p>
            <Button variant="outline" size="sm" onClick={() => router.push("/metas")} className="mt-3">
              Criar primeira meta
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
