"use client"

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
  /** Limpa a seleção do campo depois de remover */
  onLimpar: () => void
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
                onLimpar()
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
