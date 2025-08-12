"use client"

import { CardDescription } from "@/components/ui/card"

import { useState, useEffect } from "react"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageSquare, Inbox, MailOpen, Trash2 } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MessageViewDialog } from "@/components/dialogs/message-view-dialog"
import { Button } from "@/components/ui/button"
import { BottomNav } from "@/components/bottom-nav"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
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
import type { Message } from "@/lib/types"
import { useAuth } from "@/lib/contexts/app-context"
import { usePageData } from "@/lib/hooks/use-page-data"
import { useDataSync } from "@/lib/utils/data-sync"

export default function MensagensPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isViewDialogOpen, setIsMessageViewDialogOpen] = useState(false)
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
  const { user } = useAuth()

  const {
    data: messages,
    loading,
    addItem,
    updateItem,
    deleteItem,
  } = usePageData<Message>({
    table: "messages",
    orderBy: { column: "created_at", ascending: false },
  })

  const { lastSync } = useDataSync("messages")

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  useEffect(() => {
    if (messages.length === 0 && !loading) {
      const defaultMessages = [
        {
          sender: "Suporte OrganizeBiz",
          subject: "Bem-vindo à sua central de mensagens!",
          content:
            "Olá! Bem-vindo à sua central de mensagens da OrganizeBiz. Estamos aqui para ajudar com qualquer dúvida ou suporte que você precisar. Sinta-se à vontade para explorar nossos recursos e entrar em contato se precisar de algo.",
          date: "25/07/2025",
          time: "10:30 AM",
          read: false,
        },
        {
          sender: "Notificação do Sistema",
          subject: "Sua assinatura foi renovada com sucesso.",
          content:
            "Prezado(a) usuário(a),\nGostaríamos de informar que sua assinatura do OrganizeBiz foi renovada com sucesso para o próximo período. Agradecemos a sua confiança em nossos serviços.\n\nSe tiver alguma dúvida sobre sua assinatura ou precisar de assistência, por favor, entre em contato com nossa equipe de suporte.\n\nAtenciosamente,\nEquipe OrganizeBiz",
          date: "24/07/2025",
          time: "09:00 AM",
          read: false,
        },
        {
          sender: "Promoções OrganizeBiz",
          subject: "Oferta especial para você!",
          content:
            "Não perca nossa nova oferta exclusiva para clientes OrganizeBiz! Visite a seção de promoções para saber mais.",
          date: "20/07/2025",
          time: "02:15 PM",
          read: true,
        },
      ]

      defaultMessages.forEach((msg) => addItem(msg))
    }
  }, [messages.length, loading, addItem])

  const handleMessageClick = (message: Message) => {
    setSelectedMessage(message)
    setIsMessageViewDialogOpen(true)
  }

  const handleMarkAsRead = async (id: string) => {
    await updateItem(id, { read: true })
  }

  const handleDeleteMessage = async (id: string) => {
    await deleteItem(id)
  }

  const unreadMessages = messages.filter((msg) => !msg.read)
  const readMessages = messages.filter((msg) => msg.read)
  const isMobile = useIsMobile()

  return (
    <div className="flex flex-col min-h-screen w-full bg-white">
      <TopHeader title="Mensagens" showBackButton={false} />
      <div className="flex flex-1">
        <Sidebar activeTab="" />
        <main
          className={cn("flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6 lg:gap-8 lg:p-8 w-full", isMobile && "pb-16")}
        >
          <div className="flex items-center">
            <h1 className="text-lg font-semibold md:text-2xl">Central de Mensagens</h1>
          </div>
          <Tabs defaultValue="unread" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-[#2563eb]">
              <TabsTrigger
                value="unread"
                className="flex items-center gap-2 text-white data-[state=active]:bg-white/20 data-[state=active]:text-white"
              >
                <Inbox className="h-4 w-4" />
                Não Lidas ({unreadMessages.length})
              </TabsTrigger>
              <TabsTrigger
                value="read"
                className="flex items-center gap-2 text-white data-[state=active]:bg-white/20 data-[state=active]:text-white"
              >
                <MailOpen className="h-4 w-4" />
                Lidas ({readMessages.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="unread">
              <Card className="col-span-full border border-[#D1D5DB]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Inbox className="h-5 w-5 text-blue-500" />
                    Caixa de Entrada (Não Lidas)
                  </CardTitle>
                  <CardDescription>Visualize suas mensagens recebidas que ainda não foram lidas.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {unreadMessages.length > 0 ? (
                    unreadMessages.map((message) => (
                      <div
                        key={message.id}
                        className="flex items-center gap-4 p-3 rounded-md hover:bg-gray-100 transition-colors cursor-pointer group"
                      >
                        <div className="flex-shrink-0" onClick={() => handleMessageClick(message)}>
                          <MessageSquare className="h-6 w-6 text-gray-500" />
                        </div>
                        <div className="flex-1 min-w-0" onClick={() => handleMessageClick(message)}>
                          <p className="font-medium truncate">{message.sender}</p>
                          <p className="text-sm text-gray-500 truncate hidden md:block">{message.subject}</p>
                        </div>
                        <span
                          className="text-xs text-gray-400 flex-shrink-0 hidden md:block"
                          onClick={() => handleMessageClick(message)}
                        >
                          {message.date}
                        </span>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="ml-2 flex-shrink-0"
                              onClick={(e) => {
                                e.stopPropagation()
                              }}
                              aria-label={`Excluir mensagem de ${message.sender}`}
                            >
                              <Trash2 className="h-5 w-5 text-red-500" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza de que deseja eliminar esta mensagem? Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteMessage(message.id)}>
                                Eliminar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 text-sm">Nenhuma nova mensagem.</div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="read">
              <Card className="col-span-full border border-[#D1D5DB]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MailOpen className="h-5 w-5 text-green-500" />
                    Mensagens Lidas
                  </CardTitle>
                  <CardDescription>Visualize suas mensagens que já foram lidas.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {readMessages.length > 0 ? (
                    readMessages.map((message) => (
                      <div
                        key={message.id}
                        className="flex items-center gap-4 p-3 rounded-md hover:bg-gray-100 transition-colors cursor-pointer group"
                      >
                        <div className="flex-shrink-0" onClick={() => handleMessageClick(message)}>
                          <MessageSquare className="h-6 w-6 text-gray-400" />
                        </div>
                        <div className="flex-1 min-w-0" onClick={() => handleMessageClick(message)}>
                          <p className="font-medium text-gray-700 truncate">{message.sender}</p>
                          <p className="text-sm text-gray-500 truncate hidden md:block">{message.subject}</p>
                        </div>
                        <span
                          className="text-xs text-gray-400 flex-shrink-0 hidden md:block"
                          onClick={() => handleMessageClick(message)}
                        >
                          {message.date}
                        </span>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="ml-2 flex-shrink-0"
                              onClick={(e) => {
                                e.stopPropagation()
                              }}
                              aria-label={`Excluir mensagem de ${message.sender}`}
                            >
                              <Trash2 className="h-5 w-5 text-red-500" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza de que deseja eliminar esta mensagem? Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteMessage(message.id)}>
                                Eliminar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 text-sm">Nenhuma mensagem lida ainda.</div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
      <MessageViewDialog
        open={isViewDialogOpen}
        onOpenChange={setIsMessageViewDialogOpen}
        messageData={selectedMessage}
        onMarkAsRead={handleMarkAsRead}
      />
      <BottomNav activeTab="" />
    </div>
  )
}
