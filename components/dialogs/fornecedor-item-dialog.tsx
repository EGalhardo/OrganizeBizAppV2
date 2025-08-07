"use client"

import { useState, useEffect } from "react"
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from '@/hooks/use-toast'
import { createClient } from '@/utils/supabase/client'
import { Loader2 } from 'lucide-react'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'

interface FornecedorItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  fornecedor?: any // Fornecedor a ser editado (opcional)
  onSave: () => void // Callback para recarregar a lista após salvar
}

export function FornecedorItemDialog({ open, onOpenChange, fornecedor, onSave }: FornecedorItemDialogProps) {
  const [nome, setNome] = useState('')
  const [contacto, setContacto] = useState('')
  const [email, setEmail] = useState('')
  const [endereco, setEndereco] = useState('')
  const [tipoFornecimento, setTipoFornecimento] = useState('')
  const [nif, setNif] = useState('')
  const [observacoes, setObservacoes] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (fornecedor) {
      setNome(fornecedor.nome || '')
      setContacto(fornecedor.contacto || '')
      setEmail(fornecedor.email || '')
      setEndereco(fornecedor.endereco || '')
      setTipoFornecimento(fornecedor.tipo_fornecimento || '')
      setNif(fornecedor.nif || '')
      setObservacoes(fornecedor.observacoes || '')
    } else {
      // Reset form when dialog opens for new item
      setNome('')
      setContacto('')
      setEmail('')
      setEndereco('')
      setTipoFornecimento('')
      setNif('')
      setObservacoes('')
    }
  }, [fornecedor, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()

    const dataToSave = {
      nome,
      contacto,
      email,
      endereco,
      tipo_fornecimento: tipoFornecimento,
      nif,
      observacoes,
    }

    let error = null
    if (fornecedor) {
      // Update existing
      const { error: updateError } = await supabase
        .from('fornecedores')
        .update(dataToSave)
        .eq('id', fornecedor.id)
      error = updateError
    } else {
      // Insert new
      const { error: insertError } = await supabase
        .from('fornecedores')
        .insert(dataToSave)
      error = insertError
    }

    setLoading(false)
    if (error) {
      toast({
        title: 'Erro ao salvar fornecedor',
        description: error.message,
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Sucesso!',
        description: `Fornecedor ${fornecedor ? 'atualizado' : 'adicionado'} com sucesso.`,
      })
      onSave() // Recarrega a lista
      onOpenChange(false) // Fecha o diálogo
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          {/* VisuallyHidden para acessibilidade, mantendo o design visual */}
          <VisuallyHidden>
            <DialogTitle>{fornecedor ? 'Editar Fornecedor' : 'Adicionar Novo Fornecedor'}</DialogTitle>
            <DialogDescription>
              {fornecedor
                ? 'Faça alterações nos detalhes do fornecedor aqui.'
                : 'Preencha os detalhes para adicionar um novo fornecedor.'}
            </DialogDescription>
          </VisuallyHidden>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {fornecedor ? 'Editar Fornecedor' : 'Adicionar Novo Fornecedor'}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {fornecedor
              ? 'Faça alterações nos detalhes do fornecedor aqui.'
              : 'Preencha os detalhes para adicionar um novo fornecedor.'}
          </p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="nome" className="text-right">
              Nome
            </Label>
            <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} className="col-span-3" required />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="contacto" className="text-right">
              Contacto
            </Label>
            <Input id="contacto" value={contacto} onChange={(e) => setContacto(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">
              Email
            </Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="endereco" className="text-right">
              Endereço
            </Label>
            <Input id="endereco" value={endereco} onChange={(e) => setEndereco(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="tipoFornecimento" className="text-right">
              Tipo Fornecimento
            </Label>
            <Select value={tipoFornecimento} onValueChange={setTipoFornecimento}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Selecione o tipo de fornecimento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="produtos">Produtos</SelectItem>
                <SelectItem value="servicos">Serviços</SelectItem>
                <SelectItem value="materia-prima">Matéria-Prima</SelectItem>
                <SelectItem value="outros">Outros</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="nif" className="text-right">
              NIF
            </Label>
            <Input id="nif" value={nif} onChange={(e) => setNif(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="observacoes" className="text-right">
              Observações
            </Label>
            <Textarea id="observacoes" value={observacoes} onChange={(e) => setObservacoes(e.target.value)} className="col-span-3" />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar mudanças'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
