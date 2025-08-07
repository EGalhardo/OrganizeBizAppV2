import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Send, Inbox, Archive, Trash2, Star, Mail, PlusCircle } from 'lucide-react'
import { useState } from "react"

export default function EmailPage() {
  const [selectedMailbox, setSelectedMailbox] = useState("inbox")
  const [isComposing, setIsComposing] = useState(false)
  const [to, setTo] = useState("")
  const [subject, setSubject] = useState("")
  const [body, setBody] = useState("")

  const emails = {
    inbox: [
      { id: "1", from: "suporte@example.com", subject: "Sua fatura de Outubro", snippet: "Prezado cliente, sua fatura de outubro está disponível...", date: "2023-10-25", read: false },
      { id: "2", from: "marketing@empresa.com", subject: "Novas funcionalidades na plataforma", snippet: "Descubra as últimas atualizações que preparamos para você...", date: "2023-10-24", read: true },
      { id: "3", from: "notificacoes@app.com", subject: "Lembrete: Reunião amanhã", snippet: "Não se esqueça da reunião agendada para amanhã às 10h...", date: "2023-10-23", read: false },
    ],
    sent: [
      { id: "4", to: "cliente@example.com", subject: "Proposta de Projeto", snippet: "Segue em anexo a proposta detalhada para o projeto X...", date: "2023-10-25", read: true },
      { id: "5", to: "parceiro@example.com", subject: "Confirmação de Parceria", snippet: "Confirmamos o início da nossa parceria a partir de hoje...", date: "2023-10-22", read: true },
    ],
    archive: [
      { id: "6", from: "antigo@example.com", subject: "Email Antigo Arquivado", snippet: "Este é um email de teste que foi arquivado...", date: "2023-09-01", read: true },
    ],
    trash: [
      { id: "7", from: "spam@example.com", subject: "Oferta Imperdível", snippet: "Ganhe 1 milhão de dólares agora...", date: "2023-10-20", read: true },
    ],
  }

  const currentEmails = emails[selectedMailbox as keyof typeof emails] || []

  const handleSendEmail = () => {
    console.log({ to, subject, body })
    // Lógica para enviar o email
    setIsComposing(false)
    setTo("")
    setSubject("")
    setBody("")
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-4 xl:grid-cols-4">
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle>Caixas de Correio</CardTitle>
              <CardDescription>
                Gerencie seus emails.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Button
                variant={selectedMailbox === "inbox" ? "secondary" : "ghost"}
                className="justify-start"
                onClick={() => { setSelectedMailbox("inbox"); setIsComposing(false) }}
              >
                <Inbox className="h-4 w-4 mr-2" />
                Caixa de Entrada ({emails.inbox.filter(e => !e.read).length})
              </Button>
              <Button
                variant={selectedMailbox === "sent" ? "secondary" : "ghost"}
                className="justify-start"
                onClick={() => { setSelectedMailbox("sent"); setIsComposing(false) }}
              >
                <Send className="h-4 w-4 mr-2" />
                Enviados
              </Button>
              <Button
                variant={selectedMailbox === "archive" ? "secondary" : "ghost"}
                className="justify-start"
                onClick={() => { setSelectedMailbox("archive"); setIsComposing(false) }}
              >
                <Archive className="h-4 w-4 mr-2" />
                Arquivados
              </Button>
              <Button
                variant={selectedMailbox === "trash" ? "secondary" : "ghost"}
                className="justify-start"
                onClick={() => { setSelectedMailbox("trash"); setIsComposing(false) }}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Lixeira
              </Button>
              <Button
                variant="outline"
                className="justify-start mt-4"
                onClick={() => setIsComposing(true)}
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Escrever Email
              </Button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader className="pb-3">
              <CardTitle>{isComposing ? "Novo Email" : `Caixa de ${selectedMailbox === "inbox" ? "Entrada" : selectedMailbox === "sent" ? "Enviados" : selectedMailbox === "archive" ? "Arquivados" : "Lixeira"}`}</CardTitle>
              <CardDescription>
                {isComposing ? "Crie e envie um novo email." : `Visualize seus emails em ${selectedMailbox}.`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isComposing ? (
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="to">Para</Label>
                    <Input id="to" type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="destinatario@example.com" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="subject">Assunto</Label>
                    <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Assunto do email" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="body">Corpo do Email</Label>
                    <Textarea id="body" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Escreva seu email aqui..." className="min-h-[200px]" />
                  </div>
                  <Button onClick={handleSendEmail}>
                    <Send className="h-4 w-4 mr-2" />
                    Enviar Email
                  </Button>
                </div>
              ) : (
                <div className="grid gap-4">
                  {currentEmails.length > 0 ? (
                    currentEmails.map((email) => (
                      <Card key={email.id} className="p-4 cursor-pointer hover:bg-muted transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold">{email.from || email.to}</div>
                          <div className="text-sm text-muted-foreground">{email.date}</div>
                        </div>
                        <div className="font-medium">{email.subject}</div>
                        <div className="text-sm text-muted-foreground line-clamp-1">{email.snippet}</div>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center text-muted-foreground py-8">
                      Nenhum email nesta caixa de correio.
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
