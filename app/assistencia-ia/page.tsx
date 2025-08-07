"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Send, Sparkles, Loader2, MessageSquare } from 'lucide-react'
import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

export default function AssistenciaIaPage() {
  const [prompt, setPrompt] = useState("")
  const [response, setResponse] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGenerateResponse = async () => {
    if (!prompt.trim()) {
      setError("Por favor, digite sua pergunta ou solicitação.")
      return
    }

    setLoading(true)
    setResponse("")
    setError(null)

    try {
      const { text } = await generateText({
        model: openai("gpt-4o"),
        prompt: prompt,
        system: "Você é um assistente de negócios útil e amigável, especializado em gestão, finanças e empreendedorismo. Forneça respostas claras, concisas e úteis.",
      })
      setResponse(text)
    } catch (err) {
      console.error("Erro ao gerar resposta da IA:", err)
      setError("Ocorreu um erro ao processar sua solicitação. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Assistência de IA para Negócios</CardTitle>
              <CardDescription>
                Obtenha ajuda instantânea para suas dúvidas de gestão, finanças e empreendedorismo.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div className="relative">
                  <Sparkles className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                  <Textarea
                    placeholder="Pergunte algo sobre gestão de estoque, fluxo de caixa, marketing, etc."
                    className="min-h-[120px] pl-10 pr-4 py-3 resize-y"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <Button onClick={handleGenerateResponse} disabled={loading || !prompt.trim()}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Gerando...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Obter Resposta
                    </>
                  )}
                </Button>

                {error && (
                  <div className="text-red-500 text-sm mt-2">{error}</div>
                )}

                {response && (
                  <Card className="mt-4 border-l-4 border-blue-500 dark:border-blue-400">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <MessageSquare className="h-5 w-5 text-blue-500" />
                        Resposta da IA
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground whitespace-pre-wrap">{response}</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
