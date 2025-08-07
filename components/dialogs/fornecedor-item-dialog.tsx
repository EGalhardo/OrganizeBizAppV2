'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Fornecedor } from '@/lib/types'
import { createClient } from '@/utils/supabase/client'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'

interface FornecedorItemDialogProps {
  fornecedor?: Fornecedor
  onSave: () => void
  children: React.ReactNode
}

export function FornecedorItemDialog({
  fornecedor,
  onSave,
  children,
}: FornecedorItemDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [nome, setNome] = useState('')
  const [contacto, setContacto] = useState('')
  const [email, setEmail] = useState('')
  const [endereco, setEndereco] = useState('')
  const [nif, setNif] = useState('')
  const [observacoes, setObservacoes] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (fornecedor) {
      setNome(fornecedor.nome)
      setContacto(fornecedor.contacto || '')
      setEmail(fornecedor.email || '')
      setEndereco(fornecedor.endereco || '')
      setNif(fornecedor.nif || '')
      setObservacoes(fornecedor.observacoes || '')
    } else {
      setNome('')
      setContacto('')
      setEmail('')
      setEndereco('')
      setNif('')
      setObservacoes('')
    }
  }, [fornecedor, isOpen])

  const handleSave = async () => {
    setLoading(true)
    const dataToSave = {
      nome,
      contacto: contacto || null,
      email: email || null,
      endereco: endereco || null,
      nif: nif || null,
      observacoes: observacoes || null,
    }

    let error = null
    if (fornecedor) {
      const { error: updateError } = await supabase
        .from('fornecedores')
        .update(dataToSave)
        .eq('id', fornecedor.id)
      error = updateError
    } else {
      const { error: insertError } = await supabase
        .from('fornecedores')
        .insert(dataToSave)
      error = insertError
    }

    if (error) {
      toast.error('Erro ao salvar fornecedor', {
        description: error.message,
      })
    } else {
      toast.success('Fornecedor salvo com sucesso!')
      onSave()
      setIsOpen(false)
    }
    setLoading(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          {/* Adicionado DialogTitle e DialogDescription para acessibilidade */}
          <DialogTitle>
            <VisuallyHidden>
              {fornecedor ? 'Editar Fornecedor' : 'Adicionar Novo Fornecedor'}
            </VisuallyHidden>
          </DialogTitle>
          <DialogDescription>
            <VisuallyHidden>
              Preencha os detalhes do fornecedor. Clique em salvar quando terminar.
            </VisuallyHidden>
          </DialogDescription>
          <h2 className="text-lg font-semibold">
            {fornecedor ? 'Editar Fornecedor' : 'Adicionar Novo Fornecedor'}
          </h2>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="nome" className="text-right">
              Nome
            </Label>
            <Input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="contacto" className="text-right">
              Contacto
            </Label>
            <Input
              id="contacto"
              value={contacto}
              onChange={(e) => setContacto(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="endereco" className="text-right">
              Endereço
            </Label>
            <Input
              id="endereco"
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="nif" className="text-right">
              NIF
            </Label>
            <Input
              id="nif"
              value={nif}
              onChange={(e) => setNif(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="observacoes" className="text-right">
              Observações
            </Label>
            <Textarea
              id="observacoes"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              'Salvar'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
