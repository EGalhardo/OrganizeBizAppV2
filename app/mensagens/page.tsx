"use client"

import { CardDescription } from "@/components/ui/card"

import { useState, useEffect } from "react"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageSquare, Inbox, MailOpen, Trash2, Send, Plus, Search } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MessageViewDialog } from "@/components/dialogs/message-view-dialog"
import { Button } from "@/components/ui/button"
import { BottomNav } from "@/components/bottom-nav"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { supabase } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"
import type { Message } from "@/lib/types"
import { ProtectedRoute } from "@/components/auth-guard"

export default function MensagensPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isViewDialogOpen, setIsMessageViewDialogOpen] = useState(false)
  const [isComposeDialogOpen, setIsComposeDialogOpen] = useState(false)
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const [composeForm, setComposeForm] = useState({
    recipient: "",
    subject: "",
    content: "",
  })

  useEffect(() => {
    window.scrollTo(0, 0)
    loadMessages()
  }, [])

  const [messages, setMessages] = useState<Message[]>([])

  const loadMessages = async () => {
    try {
      setIsLoading(true)
      const { data, error } = await supabase.from("mensagens").select("*").order("created_at", { ascending: false })

      if (error) {
        console.error("Erro ao carregar mensagens:", error)
        // Use fallback data if database fails
        setMessages([
          {
            id: "1",
            sender: "Suporte OrganizeBiz",
            subject: "Bem-vindo à sua central de mensagens!",
            content:
              "Olá! Bem-vindo à sua central de mensagens da OrganizeBiz. Estamos aqui para ajudar com qualquer dúvida ou suporte que você precisar. Sinta-se à vontade para explorar nossos recursos e entrar em contato se precisar de algo.",
            date: "25/07/2025",
            time: "10:30 AM",
            read: false,
          },
          {
            id: "2",
            sender: "Notificação do Sistema",
            subject: "Sua assinatura foi renovada com sucesso.",
            content:
              "Prezado(a) usuário(a),\nGostaríamos de informar que sua assinatura do OrganizeBiz foi renovada com sucesso para o próximo período. Agradecemos a sua confiança em nossos serviços.\n\nSe tiver alguma dúvida sobre sua assinatura ou precisar de assistência, por favor, entre em contato com nossa equipe de suporte.\n\nAtenciosamente,\nEquipe OrganizeBiz",
            date: "24/07/2025",
            time: "09:00 AM",
            read: false,
          },
          {
            id: "3",
            sender: "Promoções OrganizeBiz",
            subject: "Oferta especial para você!",
            content:
              "Não perca nossa nova oferta exclusiva para clientes OrganizeBiz! Visite a seção de promoções para saber mais.",
            date: "20/07/2025",
            time: "02:15 PM",
            read: true,
          },
        ])
      } else {
        // Transform database data to match Message interface
        const transformedMessages = data.map((msg) => ({
          id: msg.id,
          sender: msg.remetente || "Sistema",
          subject: msg.assunto || "Sem assunto",
          content: msg.conteudo || "",
          date: new Date(msg.created_at).toLocaleDateString("pt-BR"),
          time: new Date(msg.created_at).toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          read: msg.lida || false,
        }))
        setMessages(transformedMessages)
      }
    } catch (error) {
      console.error("Erro ao carregar mensagens:", error)
      toast({
        title: "Erro",
        description: "Não foi possível carregar as mensagens. Usando dados de exemplo.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!composeForm.recipient || !composeForm.subject || !composeForm.content) {
      toast({
        title: "Erro",
        description: "Por favor, preencha todos os campos.",
        variant: "destructive",
      })
      return
    }

    try {
      setIsLoading(true)
      const { error } = await supabase.from("mensagens").insert([
        {
          remetente: "Você",
          destinatario: composeForm.recipient,
          assunto: composeForm.subject,
          conteudo: composeForm.content,
          lida: false,
        },
      ])

      if (error) {
        console.error("Erro ao enviar mensagem:", error)
        toast({
          title: "Erro",
          description: "Não foi possível enviar a mensagem.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Sucesso",
          description: "Mensagem enviada com sucesso!",
        })
        setComposeForm({ recipient: "", subject: "", content: "" })
        setIsComposeDialogOpen(false)
        loadMessages() // Reload messages
      }
    } catch (error) {
      console.error("Erro ao enviar mensagem:", error)
      toast({
        title: "Erro",
        description: "Erro interno. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleMessageClick = (message: Message) => {
    setSelectedMessage(message)
    setIsMessageViewDialogOpen(true)
  }

  const handleMarkAsRead = async (id: string) => {
    try {
      const { error } = await supabase.from("mensagens").update({ lida: true }).eq("id", id)

      if (error) {
        console.error("Erro ao marcar como lida:", error)
      }

      setMessages((prevMessages) => prevMessages.map((msg) => (msg.id === id ? { ...msg, read: true } : msg)))
    } catch (error) {
      console.error("Erro ao marcar como lida:", error)
    }
  }

  const handleDeleteMessage = async (id: string) => {
    try {
      const { error } = await supabase.from("mensagens").delete().eq("id", id)

      if (error) {
        console.error("Erro ao eliminar mensagem:", error)
        toast({
          title: "Erro",
          description: "Não foi possível eliminar a mensagem.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Sucesso",
          description: "Mensagem eliminada com sucesso!",
        })
      }
    } catch (error) {
      console.error("Erro ao eliminar mensagem:", error)
    }

    setMessages((prevMessages) => prevMessages.filter((msg) => msg.id !== id))
  }

  const filteredMessages = messages.filter(
    (message) =>
      message.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.content.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const unreadMessages = filteredMessages.filter((msg) => !msg.read)
  const readMessages = filteredMessages.filter((msg) => msg.read)
  const isMobile = useIsMobile()

  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen w-full bg-white">
        <TopHeader title="Mensagens" showBackButton={false} />
        <div className="flex flex-1">
          <Sidebar activeTab="" />
          <main
            className={cn("flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6 lg:gap-8 lg:p-8 w-full", isMobile && "pb-16")}
          >
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-semibold md:text-2xl">Central de Mensagens</h1>
              <Dialog open={isComposeDialogOpen} onOpenChange={setIsComposeDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Plus className="h-4 w-4 mr-2" />
                    Nova Mensagem
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>Compor Nova Mensagem</DialogTitle>
                    <DialogDescription>Envie uma mensagem para outro usuário do sistema.</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="recipient">Destinatário</Label>
                      <Input
                        id="recipient"
                        placeholder="Nome do destinatário"
                        value={composeForm.recipient}
                        onChange={(e) => setComposeForm((prev) => ({ ...prev, recipient: e.target.value }))}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="subject">Assunto</Label>
                      <Input
                        id="subject"
                        placeholder="Assunto da mensagem"
                        value={composeForm.subject}
                        onChange={(e) => setComposeForm((prev) => ({ ...prev, subject: e.target.value }))}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="content">Mensagem</Label>
                      <Textarea
                        id="content"
                        placeholder="Digite sua mensagem aqui..."
                        className="min-h-[120px]"
                        value={composeForm.content}
                        onChange={(e) => setComposeForm((prev) => ({ ...prev, content: e.target.value }))}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsComposeDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleSendMessage} disabled={isLoading}>
                      <Send className="h-4 w-4 mr-2" />
                      {isLoading ? "Enviando..." : "Enviar"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Pesquisar mensagens..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-[#E5E7EB]"
              />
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
                <Card className="col-span-full border border-[#D1D5DB] bg-white">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Inbox className="h-5 w-5 text-blue-500" />
                      Caixa de Entrada (Não Lidas)
                    </CardTitle>
                    <CardDescription>Visualize suas mensagens recebidas que ainda não foram lidas.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                    {isLoading ? (
                      <div className="text-center text-gray-500 text-sm py-8">Carregando mensagens...</div>
                    ) : unreadMessages.length > 0 ? (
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
                      <div className="text-center text-gray-500 text-sm">
                        {searchTerm ? "Nenhuma mensagem não lida encontrada." : "Nenhuma nova mensagem."}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="read">
                <Card className="col-span-full border border-[#D1D5DB] bg-white">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MailOpen className="h-5 w-5 text-green-500" />
                      Mensagens Lidas
                    </CardTitle>
                    <CardDescription>Visualize suas mensagens que já foram lidas.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                    {isLoading ? (
                      <div className="text-center text-gray-500 text-sm py-8">Carregando mensagens...</div>
                    ) : readMessages.length > 0 ? (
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
                      <div className="text-center text-gray-500 text-sm">
                        {searchTerm ? "Nenhuma mensagem lida encontrada." : "Nenhuma mensagem lida ainda."}
                      </div>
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
    </ProtectedRoute>
  )
}
