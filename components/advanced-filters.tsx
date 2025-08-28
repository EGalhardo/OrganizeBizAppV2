"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Filter, X, Calendar, User, Tag, Settings } from "lucide-react"
import type { ReportFilters } from "@/lib/supabase-reports"

interface AdvancedFiltersProps {
  filters: ReportFilters
  onFiltersChange: (filters: ReportFilters) => void
  onApplyFilters: () => void
  onClearFilters: () => void
}

export function AdvancedFilters({ filters, onFiltersChange, onApplyFilters, onClearFilters }: AdvancedFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const updateFilter = (key: keyof ReportFilters, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value || undefined,
    })
  }

  const getActiveFiltersCount = () => {
    return Object.values(filters).filter((value) => value && value.trim() !== "").length
  }

  const hasActiveFilters = getActiveFiltersCount() > 0

  return (
    <Card className="shadow-lg border bg-white" style={{ borderColor: "#E5E7EB" }}>
      <CardHeader className="pb-4 bg-white">
        <div className="flex items-center justify-between bg-white">
          <CardTitle className="text-lg text-gray-800 flex items-center gap-2">
            <Filter className="w-5 h-5 text-blue-600" />
            Filtros Avançados
            {hasActiveFilters && (
              <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                {getActiveFiltersCount()}
              </Badge>
            )}
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-blue-600 hover:text-white hover:bg-blue-600 transition-all duration-200"
          >
            {isExpanded ? "Recolher" : "Expandir"}
          </Button>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="space-y-4 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Filtro de Data Inicial */}
            <div className="space-y-2">
              <Label htmlFor="startDate" className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Data Inicial
              </Label>
              <Input
                id="startDate"
                type="date"
                value={filters.startDate || ""}
                onChange={(e) => updateFilter("startDate", e.target.value)}
                style={{ borderColor: "#E5E7EB" }}
              />
            </div>

            {/* Filtro de Data Final */}
            <div className="space-y-2">
              <Label htmlFor="endDate" className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Data Final
              </Label>
              <Input
                id="endDate"
                type="date"
                value={filters.endDate || ""}
                onChange={(e) => updateFilter("endDate", e.target.value)}
                style={{ borderColor: "#E5E7EB" }}
              />
            </div>

            {/* Filtro de Categoria */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Categoria
              </Label>
              <Select value={filters.category || "all"} onValueChange={(value) => updateFilter("category", value)}>
                <SelectTrigger style={{ borderColor: "#E5E7EB" }}>
                  <SelectValue placeholder="Todas as categorias" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as categorias</SelectItem>
                  <SelectItem value="caixa">Caixa</SelectItem>
                  <SelectItem value="estoque">Estoque</SelectItem>
                  <SelectItem value="clientes">Clientes</SelectItem>
                  <SelectItem value="fornecedores">Fornecedores</SelectItem>
                  <SelectItem value="transferencias">Transferências</SelectItem>
                  <SelectItem value="pagamentos">Pagamentos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Filtro de Usuário */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Usuário
              </Label>
              <Input
                placeholder="ID do usuário"
                value={filters.userId || ""}
                onChange={(e) => updateFilter("userId", e.target.value)}
                style={{ borderColor: "#E5E7EB" }}
              />
            </div>

            {/* Filtro de Módulo */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Módulo
              </Label>
              <Select value={filters.module || "all"} onValueChange={(value) => updateFilter("module", value)}>
                <SelectTrigger style={{ borderColor: "#E5E7EB" }}>
                  <SelectValue placeholder="Todos os módulos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os módulos</SelectItem>
                  <SelectItem value="vendas">Vendas</SelectItem>
                  <SelectItem value="compras">Compras</SelectItem>
                  <SelectItem value="financeiro">Financeiro</SelectItem>
                  <SelectItem value="estoque">Estoque</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Filtro de Tipo de Transação */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Tipo de Transação
              </Label>
              <Select
                value={filters.transactionType || "all"}
                onValueChange={(value) => updateFilter("transactionType", value)}
              >
                <SelectTrigger style={{ borderColor: "#E5E7EB" }}>
                  <SelectValue placeholder="Todos os tipos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  <SelectItem value="Receita">Receita</SelectItem>
                  <SelectItem value="Despesa">Despesa</SelectItem>
                  <SelectItem value="EntradaStock">Entrada Estoque</SelectItem>
                  <SelectItem value="SaidaStock">Saída Estoque</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex gap-2 pt-4 border-t bg-white">
            <Button onClick={onApplyFilters} className="bg-blue-600 hover:bg-blue-700">
              <Filter className="w-4 h-4 mr-2" />
              Aplicar Filtros
            </Button>
            {hasActiveFilters && (
              <Button variant="outline" onClick={onClearFilters}>
                <X className="w-4 h-4 mr-2" />
                Limpar Filtros
              </Button>
            )}
          </div>

          {/* Filtros Ativos */}
          {hasActiveFilters && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Filtros Ativos:</Label>
              <div className="flex flex-wrap gap-2">
                {filters.startDate && (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                    Data inicial: {new Date(filters.startDate).toLocaleDateString("pt-BR")}
                    <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => updateFilter("startDate", "")} />
                  </Badge>
                )}
                {filters.endDate && (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                    Data final: {new Date(filters.endDate).toLocaleDateString("pt-BR")}
                    <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => updateFilter("endDate", "")} />
                  </Badge>
                )}
                {filters.category && filters.category !== "all" && (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                    Categoria: {filters.category}
                    <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => updateFilter("category", "")} />
                  </Badge>
                )}
                {filters.userId && (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                    Usuário: {filters.userId}
                    <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => updateFilter("userId", "")} />
                  </Badge>
                )}
                {filters.module && filters.module !== "all" && (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                    Módulo: {filters.module}
                    <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => updateFilter("module", "")} />
                  </Badge>
                )}
                {filters.transactionType && filters.transactionType !== "all" && (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                    Tipo: {filters.transactionType}
                    <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => updateFilter("transactionType", "")} />
                  </Badge>
                )}
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}
