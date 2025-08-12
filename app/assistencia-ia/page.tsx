"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Send, Bot, User } from "lucide-react"
import { useAuth, useBusiness } from "@/lib/contexts/app-context"
import { usePageData } from "@/lib/hooks/use-page-data"
import { dataSyncManager } from "@/lib/utils/data-sync"

interface Message {
  id: string
  content: string
  sender: "user" | "ai"
  timestamp: Date
}

export default function AssistenciaIAPage() {
  const { user } = useAuth()
  const { businessData } = useBusiness()

  const { data: chatHistory, addItem } = usePageData<Message>({
    table: "ai_chat_history",
    orderBy: { column: "created_at", ascending: true },
  })

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "Em que posso ajudar?",
      sender: "ai",
      timestamp: new Date(),
    },
  ])
  const [inputMessage, setInputMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)

  useEffect(() => {
    if (chatHistory.length > 0) {
      setMessages((prev) => [...prev, ...chatHistory])
    }
  }, [chatHistory])

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])

    await addItem({
      content: inputMessage,
      sender: "user",
      timestamp: new Date(),
    })

    setInputMessage("")
    setIsTyping(true)

    setTimeout(async () => {
      let aiResponseContent = `Entendi sua pergunta sobre "${inputMessage}".`

      if (inputMessage.toLowerCase().includes("vendas") || inputMessage.toLowerCase().includes("receita")) {
        aiResponseContent = `Com base nos seus dados atuais, sua receita total é de ${businessData.totalRevenue.toLocaleString("pt-BR", { style: "currency", currency: "EUR" })}. Como posso ajudá-lo a analisar ou melhorar suas vendas?`
      } else if (inputMessage.toLowerCase().includes("metas") || inputMessage.toLowerCase().includes("objetivos")) {
        aiResponseContent = `Suas metas mensais totalizam ${businessData.monthlyGoals.toLocaleString("pt-BR", { style: "currency", currency: "EUR" })}. Posso ajudá-lo a criar estratégias para alcançá-las.`
      } else if (inputMessage.toLowerCase().includes("tarefas")) {
        aiResponseContent = `Você tem ${businessData.completedTasks} tarefas concluídas. Posso ajudá-lo a organizar e priorizar suas próximas atividades.`
      } else {
        aiResponseContent += ` Como assistente IA do OrganizeBiz, posso ajudá-lo com gestão de negócios, análise de dados, relatórios e muito mais. Como posso ser mais específico em minha ajuda?`
      }

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: aiResponseContent,
        sender: "ai",
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, aiResponse])

      await addItem({
        content: aiResponseContent,
        sender: "ai",
        timestamp: new Date(),
      })

      dataSyncManager.syncPageData("assistencia-ia", ["mensagens", "configuracao"], { lastInteraction: new Date() })

      setIsTyping(false)
    }, 1500)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSendMessage()
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <TopHeader title="Assistência IA" />

      <div className="flex">
        {/* Sidebar for desktop */}
        <div className="hidden lg:block">
          <Sidebar />
        </div>

        {/* Main content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <div className="space-y-6">
            {/* Header Card */}
            <Card className="p-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0 shadow-2xl hover:shadow-3xl transition-shadow duration-300 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">Assistente IA</h1>
                  <p className="text-blue-100">Seu assistente inteligente para gestão de negócios</p>
                  {user && (
                    <p className="text-blue-200 text-sm mt-1">
                      Olá, {user.email}! Tenho acesso aos seus dados de negócio para melhor assistência.
                    </p>
                  )}
                </div>
              </div>
            </Card>

            {/* Chat Container */}
            <Card className="flex-1 bg-white/80 backdrop-blur-sm border-0 shadow-2xl hover:shadow-3xl transition-shadow duration-300 rounded-3xl">
              <div className="h-[500px] flex flex-col">
                {/* Messages Area */}
                <div className="flex-1 p-6 overflow-y-auto space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`flex items-start gap-3 max-w-[80%] ${message.sender === "user" ? "flex-row-reverse" : ""}`}
                      >
                        {/* Avatar */}
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            message.sender === "ai"
                              ? "bg-gradient-to-br from-blue-500 to-purple-600"
                              : "bg-gradient-to-br from-gray-500 to-gray-600"
                          }`}
                        >
                          {message.sender === "ai" ? (
                            <Bot className="w-4 h-4 text-white" />
                          ) : (
                            <User className="w-4 h-4 text-white" />
                          )}
                        </div>

                        {/* Message Bubble */}
                        <div
                          className={`rounded-2xl px-4 py-3 ${
                            message.sender === "ai"
                              ? "bg-blue-50 text-gray-800 rounded-tl-none"
                              : "bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-tr-none"
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <span
                            className={`text-xs mt-1 block ${
                              message.sender === "ai" ? "text-gray-500" : "text-blue-100"
                            }`}
                          >
                            {message.timestamp.toLocaleTimeString("pt-BR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Typing Indicator */}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                        <div className="bg-blue-50 rounded-2xl px-4 py-3">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div
                              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                              style={{ animationDelay: "0.1s" }}
                            ></div>
                            <div
                              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                              style={{ animationDelay: "0.2s" }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input Area */}
                <div className="p-6 border-t bg-gray-50/50">
                  <div className="flex gap-3">
                    <Input
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Por Favor, Faça a pergunta..."
                      className="flex-1 rounded-full border-gray-200 focus:border-blue-500 focus:ring-blue-500 h-12 text-base"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!inputMessage.trim()}
                      className="rounded-full w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 border-0 shadow-lg flex-shrink-0"
                    >
                      <Send className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </main>
      </div>

      {/* Bottom Navigation for mobile */}
      <div className="lg:hidden">
        <BottomNav />
      </div>
    </div>
  )
}
