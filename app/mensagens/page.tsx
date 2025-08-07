'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Send, Search, MessageSquare, Loader2 } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { useIsMobile } from '@/hooks/use-mobile' // Importação corrigida
import { TopHeader } from '@/components/top-header' // Import TopHeader
import { createClient } from '@/utils/supabase/client'

interface Message {
  id: string
  sender: string
  content: string
  timestamp: string
  is_read: boolean
}

interface Contact {
  id: string
  name: string
  avatar: string
  lastMessage: string
  unreadCount: number
}

export default function MensagensPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [loadingContacts, setLoadingContacts] = useState(false)
  const isMobile = useIsMobile() // Uso corrigido

  useEffect(() => {
    // Simular carregamento de contatos
    setLoadingContacts(true)
    const fetchedContacts: Contact[] = [
      { id: '1', name: 'Suporte OrganizeBiz', avatar: '/placeholder.svg?height=40&width=40', lastMessage: 'Olá! Como podemos ajudar?', unreadCount: 2 },
      { id: '2', name: 'Equipe de Vendas', avatar: '/placeholder.svg?height=40&width=40', lastMessage: 'Sua proposta foi enviada.', unreadCount: 0 },
      { id: '3', name: 'Marketing', avatar: '/placeholder.svg?height=40&width=40', lastMessage: 'Nova campanha lançada!', unreadCount: 1 },
    ]
    setTimeout(() => {
      setContacts(fetchedContacts)
      setLoadingContacts(false)
      if (fetchedContacts.length > 0) {
        setSelectedContact(fetchedContacts[0])
      }
    }, 1000)
  }, [])

  useEffect(() => {
    if (selectedContact) {
      setLoadingMessages(true)
      // Simular carregamento de mensagens para o contato selecionado
      const fetchedMessages: Message[] = [
        { id: 'm1', sender: selectedContact.name, content: 'Olá! Em que posso ajudar hoje?', timestamp: '10:00 AM', is_read: true },
        { id: 'm2', sender: 'Você', content: 'Preciso de ajuda com a faturação.', timestamp: '10:05 AM', is_read: true },
        { id: 'm3', sender: selectedContact.name, content: 'Claro, qual é a sua dúvida específica?', timestamp: '10:10 AM', is_read: false },
      ]
      setTimeout(() => {
        setMessages(fetchedMessages)
        setLoadingMessages(false)
      }, 500)
    } else {
      setMessages([])
    }
  }, [selectedContact])

  const handleSendMessage = async () => {
    if (newMessage.trim() === '' || !selectedContact) {
      toast({
        title: 'Erro',
        description: 'Por favor, digite uma mensagem e selecione um contato.',
        variant: 'destructive',
      })
      return
    }

    const messageToSend: Message = {
      id: Date.now().toString(),
      sender: 'Você', // Assumindo que a mensagem é enviada pelo usuário
      content: newMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      is_read: false, // Mensagens enviadas são inicialmente não lidas pelo destinatário
    }

    setMessages((prevMessages) => [...prevMessages, messageToSend])
    setNewMessage('')
    toast({
      title: 'Mensagem Enviada',
      description: 'Sua mensagem foi enviada com sucesso.',
    })

    // Simular envio para o backend
    await new Promise((resolve) => setTimeout(resolve, 500))
    // Aqui você integraria a lógica real de envio de mensagem para o backend
  }

  const handleContactSelect = (contact: Contact) => {
    setSelectedContact(contact)
    // Marcar mensagens como lidas ao selecionar o contato
    setContacts((prevContacts) =>
      prevContacts.map((c) => (c.id === contact.id ? { ...c, unreadCount: 0 } : c))
    )
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-gray-100 dark:bg-gray-950">
      <TopHeader title="Mensagens" showBackButton={true} /> {/* Adiciona o TopHeader */}
      <main className="flex flex-1 flex-col p-4 md:p-6 lg:flex-row lg:gap-6">
        {/* Painel de Contatos */}
        <Card className={isMobile ? 'w-full mb-4' : 'w-full lg:w-1/3'}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-semibold">Contatos</CardTitle>
            <Button variant="ghost" size="icon">
              <Search className="h-5 w-5 text-gray-500" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-200px)] lg:h-[calc(100vh-180px)]">
              {loadingContacts ? (
                <div className="flex items-center justify-center h-full p-4">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                  <span className="ml-2 text-gray-500">Carregando contatos...</span>
                </div>
              ) : contacts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full p-4 text-gray-500">
                  <MessageSquare className="h-12 w-12 mb-4" />
                  <p>Nenhum contato encontrado.</p>
                </div>
              ) : (
                contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 ${
                      selectedContact?.id === contact.id ? 'bg-gray-100 dark:bg-gray-800' : ''
                    }`}
                    onClick={() => handleContactSelect(contact)}
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={contact.avatar || "/placeholder.svg"} alt={contact.name} />
                      <AvatarFallback>{contact.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium">{contact.name}</p>
                      <p className="text-sm text-gray-500 truncate">{contact.lastMessage}</p>
                    </div>
                    {contact.unreadCount > 0 && (
                      <span className="ml-auto rounded-full bg-blue-500 px-2 py-1 text-xs font-bold text-white">
                        {contact.unreadCount}
                      </span>
                    )}
                  </div>
                ))
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Painel de Conversa */}
        <Card className={isMobile ? 'w-full' : 'w-full lg:w-2/3 flex flex-col'}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-semibold">
              {selectedContact ? selectedContact.name : 'Selecione um Contato'}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col p-0">
            <ScrollArea className="flex-1 p-4">
              {loadingMessages ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                  <span className="ml-2 text-gray-500">Carregando mensagens...</span>
                </div>
              ) : messages.length === 0 && selectedContact ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <MessageSquare className="h-12 w-12 mb-4" />
                  <p>Nenhuma mensagem nesta conversa.</p>
                  <p>Comece uma nova conversa!</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 mb-4 ${
                      msg.sender === 'Você' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.sender !== 'Você' && (
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={selectedContact?.avatar || "/placeholder.svg"} alt={selectedContact?.name} />
                        <AvatarFallback>{msg.sender.charAt(0)}</AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={`max-w-[70%] rounded-lg p-3 ${
                        msg.sender === 'Você'
                          ? 'bg-blue-500 text-white rounded-br-none'
                          : 'bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-100 rounded-bl-none'
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      <span
                        className={`block text-xs mt-1 ${
                          msg.sender === 'Você' ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                        } text-right`}
                      >
                        {msg.timestamp}
                      </span>
                    </div>
                    {msg.sender === 'Você' && (
                      <Avatar className="h-8 w-8">
                        <AvatarImage src="/placeholder.svg?height=40&width=40" alt="Você" />
                        <AvatarFallback>VC</AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))
              )}
            </ScrollArea>
            <Separator />
            <div className="flex items-center p-4 gap-2">
              <Textarea
                placeholder="Digite sua mensagem..."
                className="flex-1 resize-none"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSendMessage()
                  }
                }}
                rows={1}
              />
              <Button onClick={handleSendMessage} disabled={!selectedContact || newMessage.trim() === ''}>
                <Send className="h-5 w-5" />
                <span className="sr-only">Enviar</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
