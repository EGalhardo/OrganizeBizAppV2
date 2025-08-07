"use client"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, Calendar, Clock, MailOpen } from "lucide-react"

interface MessageData {
  id: string
  sender: string
  subject: string
  content: string
  date: string
  time: string
  read: boolean
}

interface MessageViewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  messageData: MessageData | null
  onMarkAsRead: (id: string) => void
}

export function MessageViewDialog({ open, onOpenChange, messageData, onMarkAsRead }: MessageViewDialogProps) {
  const handleMarkAsRead = () => {
    if (messageData) {
      onMarkAsRead(messageData.id)
    }
    onOpenChange(false)
  }

  if (!messageData) {
    return null // Don't render if no message data is provided
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[98vw] max-w-[98vw] sm:max-w-[600px] md:max-w-[90vw] lg:max-w-[85vw] xl:max-w-3xl h-[98vh] max-h-[98vh] sm:h-[95vh] sm:max-h-[95vh] p-6 overflow-hidden mx-auto bg-white flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-xl font-bold text-gray-800">Visualização de Mensagem</DialogTitle>
          <DialogDescription className="text-gray-600">Detalhes completos da mensagem selecionada.</DialogDescription>
        </DialogHeader>

        <div className="flex-1 my-4 overflow-y-auto pr-2 -mr-2">
          <div className="max-w-full mx-auto space-y-6">
            {/* Header da Mensagem */}
            <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-5 h-5 text-blue-600" />
                    </div>
                    <CardTitle className="text-lg sm:text-xl text-blue-600 truncate">{messageData.subject}</CardTitle>
                  </div>
                  {!messageData.read && (
                    <Badge variant="default" className="bg-blue-600 text-white">
                      Não Lida
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-gray-600">
                  De: <span className="font-medium">{messageData.sender}</span>
                </p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>{messageData.date}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{messageData.time}</span>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Conteúdo da Mensagem */}
            <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
              <CardHeader className="pb-4">
                <CardTitle className="text-base sm:text-lg text-gray-800 flex items-center gap-2">
                  <MailOpen className="h-5 w-5 text-gray-600 flex-shrink-0" />
                  <span className="truncate">Conteúdo da Mensagem</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{messageData.content}</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row sm:justify-end gap-3 mt-4 flex-shrink-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Fechar
          </Button>
          {!messageData.read && (
            <Button onClick={handleMarkAsRead} className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
              <MailOpen className="h-4 w-4 mr-2" />
              Marcar como Lida
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
