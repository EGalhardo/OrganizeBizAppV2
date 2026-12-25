"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface RemoverItemButtonProps {
  /** Nome atualmente selecionado no campo */
  nome: string
  /** Itens cadastrados no módulo (só estes podem ser removidos) */
  itens: { id: string; nome: string }[]
  /** Remove o item do módulo */
  onRemover: (id: string) => void
  /** Limpa a seleção do campo depois de remover (recebe o nome removido) */
  onLimpar: (nome: string) => void
  /** Designação mostrada ao utilizador: "produto", "cliente" ou "fornecedor" */
  titulo?: string
}

/**
 * Botão de lixeira ao lado do dropdown do diálogo "Registar".
 * Só fica ativo quando o nome selecionado corresponde a um item cadastrado no módulo.
 * Pede confirmação antes de remover; os registos já feitos com esse item são mantidos.
 */
export function RemoverItemButton({ nome, itens, onRemover, onLimpar, titulo = "produto" }: RemoverItemButtonProps) {
  const item = nome ? itens.find((i) => i.nome === nome) : undefined

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={!item}
          aria-label={`Remover ${titulo}`}
          title={item ? `Remover ${titulo} "${item.nome}"` : `Selecione um ${titulo} adicionado para o remover`}
          className="h-12 w-12 shrink-0 rounded-xl border-2 border-red-200 text-red-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
        >
          <Trash2 className="w-5 h-5" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remover {titulo}</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza de que deseja remover &quot;{nome}&quot;? Os registos já feitos com este {titulo} são mantidos.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-500 hover:bg-red-600"
            onClick={() => {
              if (item) {
                onRemover(item.id)
                onLimpar(item.nome)
              }
            }}
          >
            Remover
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

interface RemocaoOpcaoProps {
  itens: { id: string; nome: string }[]
  onRemover: (id: string) => void
  onLimpar: (nome: string) => void
  titulo?: string
}

/**
 * Lixeira dentro de cada opção do dropdown. Usa um único diálogo de confirmação por campo.
 * Uso: {remocao.lixeira(nome)} dentro de SelectItem e {remocao.modal} no fim do diálogo.
 * A lixeira só aparece para itens cadastrados no módulo. A classe data-lixeira-opcao
 * é escondida no gatilho do Select (ver app/globals.css).
 */
export function useRemocaoOpcao({ itens, onRemover, onLimpar, titulo = "produto" }: RemocaoOpcaoProps) {
  const [alvo, setAlvo] = useState<{ id: string; nome: string } | null>(null)

  const lixeira = (nome: string) => {
    const item = itens.find((i) => i.nome === nome)
    if (!item) return null
    return (
      <button
        type="button"
        data-lixeira-opcao=""
        aria-label={`Remover ${titulo} ${item.nome}`}
        title={`Remover ${titulo} "${item.nome}"`}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setAlvo(item)
        }}
        className="ml-auto shrink-0 p-1.5 rounded-md text-red-500 hover:bg-red-50 hover:text-red-700"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    )
  }

  const modal = (
    <AlertDialog open={!!alvo} onOpenChange={(aberto) => { if (!aberto) setAlvo(null) }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remover {titulo}</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza de que deseja remover &quot;{alvo?.nome}&quot;? Os registos já feitos com este {titulo} são mantidos.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-500 hover:bg-red-600"
            onClick={() => {
              if (alvo) {
                onRemover(alvo.id)
                onLimpar(alvo.nome)
              }
              setAlvo(null)
            }}
          >
            Remover
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )

  return { lixeira, modal }
}
