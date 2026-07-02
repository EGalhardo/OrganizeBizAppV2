"use client"

import { useEffect, useState } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Package } from "lucide-react"
import { EstoqueService, type EstoqueBaixo } from "@/lib/estoque-service"
import { supabase } from "@/lib/supabase"

export function EstoqueAlerts() {
  const [estoqueBaixo, setEstoqueBaixo] = useState<EstoqueBaixo[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEstoqueBaixo = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()
        if (!user) return

        const produtos = await EstoqueService.getEstoqueBaixo(user.id)
        setEstoqueBaixo(produtos)
      } catch (error) {
        console.error("Erro ao buscar estoque baixo:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchEstoqueBaixo()
  }, [])

  if (loading || estoqueBaixo.length === 0) {
    return null
  }

  return (
    <Alert className="border-orange-200 bg-orange-50">
      <AlertTriangle className="h-4 w-4 text-orange-600" />
      <AlertDescription className="text-orange-800">
        <div className="flex items-center justify-between">
          <span className="font-medium">
            {estoqueBaixo.length} produto{estoqueBaixo.length > 1 ? "s" : ""} com estoque baixo
          </span>
          <div className="flex gap-2 flex-wrap">
            {estoqueBaixo.slice(0, 3).map((produto) => (
              <Badge key={produto.produto} variant="outline" className="text-orange-700 border-orange-300">
                <Package className="w-3 h-3 mr-1" />
                {produto.produto}: {produto.estoque_atual}
              </Badge>
            ))}
            {estoqueBaixo.length > 3 && (
              <Badge variant="outline" className="text-orange-700 border-orange-300">
                +{estoqueBaixo.length - 3} mais
              </Badge>
            )}
          </div>
        </div>
      </AlertDescription>
    </Alert>
  )
}
