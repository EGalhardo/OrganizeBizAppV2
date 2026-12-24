"use client"

import { Separator } from "@/components/ui/separator"

import type React from "react"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PlusCircle, Trash2 } from "lucide-react"
import type { Orcamento, OrcamentoItem } from "@/lib/types"

interface OrcamentoEditDialogProps {
  isOpen: boolean
  onClose: () => void
  orcamento: Orcamento
  onSave: (updatedOrcamento: Orcamento) => void
}

export function OrcamentoEditDialog({ isOpen, onClose, orcamento, onSave }: OrcamentoEditDialogProps) {
  const [editedOrcamento, setEditedOrcamento] = useState<Orcamento>(orcamento)

  useEffect(() => {
    setEditedOrcamento(orcamento)
  }, [orcamento])

  const getFormattedDate = (date: Date | undefined) => {
    if (!date) return ""
    return date.toISOString().split("T")[0] // YYYY-MM-DD
  }

  const getFormattedTime = (date: Date | undefined) => {
    if (!date) return ""
    return date.toTimeString().split(" ")[0].substring(0, 5) // HH:MM
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setEditedOrcamento((prev) => ({ ...prev, [id]: value }))
  }

  const handleDatePartChange = (e: React.ChangeEvent<HTMLInputElement>, field: "dataCriacao" | "validade") => {
    const newDateString = e.target.value
    setEditedOrcamento((prev) => {
      const currentDateTime = prev[field] ? new Date(prev[field]) : new Date()
      if (newDateString) {
        const [year, month, day] = newDateString.split("-").map(Number)
        currentDateTime.setFullYear(year, month - 1, day)
      }
      return { ...prev, [field]: currentDateTime }
    })
  }

  const handleTimePartChange = (e: React.ChangeEvent<HTMLInputElement>, field: "dataCriacao" | "validade") => {
    const newTimeString = e.target.value
    setEditedOrcamento((prev) => {
      const currentDateTime = prev[field] ? new Date(prev[field]) : new Date()
      if (newTimeString) {
        const [hours, minutes] = newTimeString.split(":").map(Number)
        currentDateTime.setHours(hours, minutes, 0, 0)
      }
      return { ...prev, [field]: currentDateTime }
    })
  }

  const handleStatusChange = (value: Orcamento["status"]) => {
    setEditedOrcamento((prev) => ({ ...prev, status: value }))
  }

  const handleItemChange = (index: number, field: keyof OrcamentoItem, value: string | number) => {
    const updatedItems = editedOrcamento.itens.map((item, i) => {
      if (i === index) {
        const updatedItem = { ...item, [field]: value } as OrcamentoItem
        // Recalculate total for item if quantity or price changes
        if (field === "quantidade" || field === "preco") {
          updatedItem.total = updatedItem.quantidade * updatedItem.preco
        }
        return updatedItem
      }
      return item
    })
    setEditedOrcamento((prev) => ({ ...prev, itens: updatedItems }))
  }

  const handleAddItem = () => {
    setEditedOrcamento((prev) => ({
      ...prev,
      itens: [...prev.itens, { id: `I${Date.now()}`, nome: "", quantidade: 1, preco: 0, total: 0 }],
    }))
  }

  const handleRemoveItem = (index: number) => {
    setEditedOrcamento((prev) => ({
      ...prev,
      itens: prev.itens.filter((_, i) => i !== index),
    }))
  }

  useEffect(() => {
    // Recalculate subtotal, discount, and total whenever items change
    const newSubtotal = editedOrcamento.itens.reduce((sum, item) => sum + item.total, 0)
    const newTotal = newSubtotal - editedOrcamento.desconto
    setEditedOrcamento((prev) => ({
      ...prev,
      subtotal: newSubtotal,
      total: newTotal,
    }))
  }, [editedOrcamento.itens, editedOrcamento.desconto])

  const handleSubmit = () => {
    onSave(editedOrcamento)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Orçamento {orcamento.id}</DialogTitle>
          <DialogDescription>Faça alterações no orçamento e clique em salvar quando terminar.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
            <Label htmlFor="cliente" className="col-span-1">
              Cliente
            </Label>
            <Input id="cliente" value={editedOrcamento.cliente} onChange={handleInputChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
            <Label htmlFor="dataCriacao" className="col-span-1">
              Data de Criação
            </Label>
            <div className="col-span-3 grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={getFormattedDate(editedOrcamento.dataCriacao)}
                onChange={(e) => handleDatePartChange(e, "dataCriacao")}
                className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl"
              />
              <Input
                type="time"
                value={getFormattedTime(editedOrcamento.dataCriacao)}
                onChange={(e) => handleTimePartChange(e, "dataCriacao")}
                className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
            <Label htmlFor="validade" className="col-span-1">
              Validade
            </Label>
            <div className="col-span-3 grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={getFormattedDate(editedOrcamento.validade)}
                onChange={(e) => handleDatePartChange(e, "validade")}
                className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl"
              />
              <Input
                type="time"
                value={getFormattedTime(editedOrcamento.validade)}
                onChange={(e) => handleTimePartChange(e, "validade")}
                className="h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
            <Label htmlFor="status" className="col-span-1">
              Status
            </Label>
            <Select value={editedOrcamento.status} onValueChange={handleStatusChange}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Selecione o status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rascunho">Rascunho</SelectItem>
                <SelectItem value="enviado">Enviado</SelectItem>
                <SelectItem value="aprovado">Aprovado</SelectItem>
                <SelectItem value="rejeitado">Rejeitado</SelectItem>
                <SelectItem value="expirado">Expirado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
            <Label htmlFor="desconto" className="col-span-1">
              Desconto (Kz)
            </Label>
            <Input
              id="desconto"
              type="number"
              value={editedOrcamento.desconto}
              onChange={(e) => handleInputChange(e)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Label htmlFor="observacoes" className="col-span-1 pt-2">
              Observações
            </Label>
            <Textarea
              id="observacoes"
              value={editedOrcamento.observacoes || ""}
              onChange={handleInputChange}
              className="col-span-3"
            />
          </div>

          <Separator className="my-4" />

          <h3 className="text-lg font-semibold">Itens do Orçamento</h3>
          {editedOrcamento.itens.map((item, index) => (
            <div key={item.id} className="grid grid-cols-1 sm:grid-cols-10 gap-2 items-center border p-3 rounded-md">
              <div className="col-span-10 sm:col-span-4">
                <Label htmlFor={`item-nome-${index}`}>Nome do Item</Label>
                <Input
                  id={`item-nome-${index}`}
                  value={item.nome}
                  onChange={(e) => handleItemChange(index, "nome", e.target.value)}
                />
              </div>
              <div className="col-span-5 sm:col-span-2">
                <Label htmlFor={`item-quantidade-${index}`}>Qtd</Label>
                <Input
                  id={`item-quantidade-${index}`}
                  type="number"
                  value={item.quantidade}
                  onChange={(e) => handleItemChange(index, "quantidade", Number.parseInt(e.target.value) || 0)}
                />
              </div>
              <div className="col-span-5 sm:col-span-3">
                <Label htmlFor={`item-preco-${index}`}>Preço Unitário (Kz)</Label>
                <Input
                  id={`item-preco-${index}`}
                  type="number"
                  value={item.preco}
                  onChange={(e) => handleItemChange(index, "preco", Number.parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="col-span-10 sm:col-span-1 flex justify-end sm:justify-center items-end">
                <Button variant="destructive" size="icon" onClick={() => handleRemoveItem(index)}>
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Remover item</span>
                </Button>
              </div>
            </div>
          ))}
          <Button variant="outline" onClick={handleAddItem} className="mt-2 bg-transparent">
            <PlusCircle className="mr-2 h-4 w-4" />
            Adicionar Item
          </Button>

          <Separator className="my-4" />

          <div className="grid grid-cols-2 gap-4 text-lg font-semibold">
            <div>Subtotal: Kz{editedOrcamento.subtotal.toLocaleString("pt-AO")}</div>
            <div>Total: Kz{editedOrcamento.total.toLocaleString("pt-AO")}</div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit}>Salvar Alterações</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
