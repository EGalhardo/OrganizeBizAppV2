'use client'

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden" // Import VisuallyHidden for accessibility

export function FornecedorItemDialog() {
  const [open, setOpen] = useState(false)
  const [fornecedorName, setFornecedorName] = useState("")
  const [fornecedorContact, setFornecedorContact] = useState("")

  const handleSubmit = () => {
    // Logic to handle form submission, e.g., save to database
    console.log("Fornecedor Name:", fornecedorName)
    console.log("Fornecedor Contact:", fornecedorContact)
    setOpen(false)
    // Reset form fields
    setFornecedorName("")
    setFornecedorContact("")
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Adicionar Fornecedor</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        {/* Added DialogHeader, DialogTitle, and DialogDescription for accessibility */}
        <DialogHeader>
          <DialogTitle>
            <VisuallyHidden>Adicionar Novo Fornecedor</VisuallyHidden>
          </DialogTitle>
          <DialogDescription>
            <VisuallyHidden>Preencha os detalhes para adicionar um novo fornecedor.</VisuallyHidden>
          </DialogDescription>
        </DialogHeader>
        {/* Your existing visual header content can go here if needed, or rely on the form labels */}
        <h2 className="text-lg font-semibold text-center mb-4">Adicionar Novo Fornecedor</h2>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Nome
            </Label>
            <Input
              id="name"
              value={fornecedorName}
              onChange={(e) => setFornecedorName(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="contact" className="text-right">
              Contacto
            </Label>
            <Input
              id="contact"
              value={fornecedorContact}
              onChange={(e) => setFornecedorContact(e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit}>
            Salvar Fornecedor
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
