"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Fornecedor } from "@/lib/types"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden" // Import VisuallyHidden

interface FornecedorItemDialogProps {
  isOpen: boolean
  onClose: () => void
  fornecedor?: Fornecedor | null
  onSave: (fornecedor: Fornecedor) => void
  isNew: boolean
}

export function FornecedorItemDialog({
  isOpen,
  onClose,
  fornecedor,
  onSave,
  isNew,
}: FornecedorItemDialogProps) {
  const [formData, setFormData] = useState<Fornecedor>(
    fornecedor || {
      id: "",
      nome: "",
      contacto: "",
      email: "",
      nif: "",
      endereco: "",
      tipoFornecimento: "",
      status: "ativo",
      dataCadastro: new Date(),
      observacoes: "",
    },
  )

  useEffect(() => {
    if (fornecedor) {
      setFormData(fornecedor)
    } else if (isNew) {
      setFormData({
        id: "",
        nome: "",
        contacto: "",
        email: "",
        nif: "",
        endereco: "",
        tipoFornecimento: "",
        status: "ativo",
        dataCadastro: new Date(),
        observacoes: "",
      })
    }
  }, [fornecedor, isNew])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setFormData((prev) => ({ ...prev, [id]: value }))
  }

  const handleSelectChange = (value: string, id: string) => {
    setFormData((prev) => ({ ...prev, [id]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] p-6">
        <DialogHeader>
          {/* Adicionado DialogTitle e DialogDescription para acessibilidade */}
          <VisuallyHidden>
            <DialogTitle>{isNew ? "Adicionar Novo Fornecedor" : "Editar Fornecedor"}</DialogTitle>
            <DialogDescription>
              {isNew
                ? "Preencha os detalhes para adicionar um novo fornecedor."
                : "Edite os detalhes do fornecedor existente."}
            </DialogDescription>
          </VisuallyHidden>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            {isNew ? "Adicionar Novo Fornecedor" : "Editar Fornecedor"}
          </h2>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="nome" className="text-right">
              Nome
            </Label>
            <Input id="nome" value={formData.nome} onChange={handleChange} className="col-span-3" required />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="contacto" className="text-right">
              Contacto
            </Label>
            <Input id="contacto" value={formData.contacto} onChange={handleChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">
              Email
            </Label>
            <Input id="email" type="email" value={formData.email} onChange={handleChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="nif" className="text-right">
              NIF
            </Label>
            <Input id="nif" value={formData.nif} onChange={handleChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="endereco" className="text-right">
              Endereço
            </Label>
            <Textarea id="endereco" value={formData.endereco} onChange={handleChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="tipoFornecimento" className="text-right">
              Tipo de Fornecimento
            </Label>
            <Input
              id="tipoFornecimento"
              value={formData.tipoFornecimento}
              onChange={handleChange}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="status" className="text-right">
              Status
            </Label>
            <Select value={formData.status} onValueChange={(value) => handleSelectChange(value, "status")}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Selecione o status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ativo">Ativo</SelectItem>
                <SelectItem value="inativo">Inativo</SelectItem>
                <SelectItem value="pendente">Pendente</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="observacoes" className="text-right">
              Observações
            </Label>
            <Textarea id="observacoes" value={formData.observacoes} onChange={handleChange} className="col-span-3" />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">{isNew ? "Adicionar" : "Salvar Alterações"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
