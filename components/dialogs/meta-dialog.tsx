"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CalendarIcon } from 'lucide-react'
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/types"

interface MetaDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<Meta, "id" | "created_at" | "user_id" | "valorAtual" | "dataInicio" | "status">) => void
  modulo: Meta["modulo"]
}

export function MetaDialog({ open, onOpenChange, onSubmit, modulo }: MetaDialogProps) {
  const [titulo, setTitulo] = useState("")
  const [descricao, setDescricao] = useState("")
  const [valorMeta, setValorMeta] = useState<number | "">("")
  const [tipo, setTipo] = useState("")
  const [periodo, setPeriodo] = useState<Meta["periodo"]>("Mensal")
  const [dataFim, setDataFim] = useState<Date | undefined>(undefined)

  useEffect(() => {
    if (!open) {
      // Reset form when dialog closes
      setTitulo("")
      setDescricao("")
      setValorMeta("")
      setTipo("")
      setPeriodo("Mensal")
      setDataFim(undefined)
    }
  }, [open])

  const handleSubmit = () => {
    if (titulo && valorMeta !== "" && tipo && periodo && dataFim) {
      onSubmit({
        modulo,
        titulo,
        descricao,
        valorMeta: Number(valorMeta),
        tipo,
        periodo,
        dataFim,
      })
      onOpenChange(false)
    }
  }

  const getTiposForModulo = (selectedModulo: Meta["modulo"]) => {
    switch (selectedModulo) {
      case "Caixa":
        return ["Receita", "Despesa", "Lucro"]
      case "Estoque":
        return ["EntradaStock", "SaidaStock", "TotalStock"]
      case "Clientes":
        return ["NovosClientes", "TotalClientes", "VendasPorCliente"]
      case "Fornecedores":
        return ["NovosFornecedores", "TotalFornecedores", "ComprasPorFornecedor"]
      case "Transferencias":
        return ["TotalTransferencias", "TransferenciasRecebidas", "TransferenciasEnviadas"]
      case "Pagamentos":
        return ["TotalPagamentos", "PagamentosRecebidos", "PagamentosEfetuados"]
      default:
        return []
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] dark:bg-gray-900 dark:text-gray-200">
        <DialogHeader>
          <DialogTitle>Definir Nova Meta para {modulo}</DialogTitle>
          <DialogDescription>Preencha os detalhes para criar uma nova meta.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="titulo" className="text-right">
              Título
            </Label>
            <Input
              id="titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="col-span-3 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="descricao" className="text-right">
              Descrição
            </Label>
            <Textarea
              id="descricao"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="col-span-3 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="valorMeta" className="text-right">
              Valor da Meta
            </Label>
            <Input
              id="valorMeta"
              type="number"
              value={valorMeta}
              onChange={(e) => setValorMeta(Number(e.target.value))}
              className="col-span-3 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="tipo" className="text-right">
              Tipo
            </Label>
            <Select value={tipo} onValueChange={setTipo}>
              <SelectTrigger className="col-span-3 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent className="dark:bg-gray-800 dark:text-gray-200">
                {getTiposForModulo(modulo).map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="periodo" className="text-right">
              Período
            </Label>
            <Select value={periodo} onValueChange={(value: Meta["periodo"]) => setPeriodo(value)}>
              <SelectTrigger className="col-span-3 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700">
                <SelectValue placeholder="Selecione o período" />
              </SelectTrigger>
              <SelectContent className="dark:bg-gray-800 dark:text-gray-200">
                <SelectItem value="Diária">Diária</SelectItem>
                <SelectItem value="Semanal">Semanal</SelectItem>
                <SelectItem value="Mensal">Mensal</SelectItem>
                <SelectItem value="Anual">Anual</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="dataFim" className="text-right">
              Data Fim
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "col-span-3 justify-start text-left font-normal dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700",
                    !dataFim && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dataFim ? format(dataFim, "PPP") : <span>Selecione uma data</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 dark:bg-gray-800 dark:text-gray-200">
                <Calendar
                  mode="single"
                  selected={dataFim}
                  onSelect={setDataFim}
                  initialFocus
                  className="dark:bg-gray-800 dark:text-gray-200"
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <DialogFooter>
          <Button
            type="submit"
            onClick={handleSubmit}
            className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800"
          >
            Salvar Meta
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
