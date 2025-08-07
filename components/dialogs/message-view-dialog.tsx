import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Mail, User, Calendar } from 'lucide-react'

interface MessageViewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  message: {
    id: string
    sender: string
    subject: string
    body: string
    date: string
    read: boolean
  } | null
}

export function MessageViewDialog({ open, onOpenChange, message }: MessageViewDialogProps) {
  if (!message) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{message.subject}</DialogTitle>
          <DialogDescription>
            Detalhes da mensagem.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 flex-shrink-0">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="h-4 w-4" />
            <span>De: {message.sender}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Data: {message.date}</span>
          </div>
        </div>
        <Separator className="my-2" />
        <ScrollArea className="flex-1 p-4 border rounded-md">
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <p className="whitespace-pre-wrap">{message.body}</p>
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Fechar</Button>
          <Button variant="outline">Responder</Button>
          <Button variant="destructive">Excluir</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
