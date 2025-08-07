import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Input } from "@/components/ui/input"
import { Search } from 'lucide-react'
import { useState } from "react"

export default function FaqTributarioPage() {
  const [searchTerm, setSearchTerm] = useState("")

  const faqItems = [
    {
      question: "O que é o Imposto sobre o Valor Acrescentado (IVA)?",
      answer: "O IVA é um imposto indireto que incide sobre o consumo de bens e serviços em todas as fases do circuito económico, desde a produção até ao consumidor final. Em Angola, foi implementado para substituir o Imposto de Consumo.",
      keywords: ["IVA", "imposto", "consumo", "Angola"]
    },
    {
      question: "Como posso obter o meu Número de Identificação Fiscal (NIF)?",
      answer: "O NIF é obtido junto à Repartição Fiscal da sua área de residência ou através do Portal do Contribuinte, mediante apresentação de documentos de identificação.",
      keywords: ["NIF", "cadastro", "documentos", "portal"]
    },
    {
      question: "Quais são os prazos para a entrega da Declaração Anual de Rendimentos?",
      answer: "Para contribuintes singulares, o prazo é geralmente até 31 de março do ano seguinte ao dos rendimentos. Para empresas, os prazos variam conforme o regime de tributação.",
      keywords: ["declaração", "rendimentos", "prazo", "empresa"]
    },
    {
      question: "O que é o Imposto Industrial?",
      answer: "O Imposto Industrial incide sobre os lucros das empresas e outras entidades que exercem atividades comerciais ou industriais. A taxa varia de acordo com o setor de atividade.",
      keywords: ["Imposto Industrial", "lucros", "empresa", "taxa"]
    },
    {
      question: "Posso pagar os meus impostos online?",
      answer: "Sim, a AGT (Administração Geral Tributária) disponibiliza plataformas online e parcerias com bancos para o pagamento de diversos impostos, facilitando o cumprimento das obrigações fiscais.",
      keywords: ["pagamento", "online", "AGT", "bancos"]
    },
  ]

  const filteredFaqItems = faqItems.filter(item =>
    item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.keywords.some(keyword => keyword.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Perguntas Frequentes - Tributário</CardTitle>
              <CardDescription>
                Encontre respostas para as suas dúvidas mais comuns sobre impostos e obrigações fiscais em Angola.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative mb-6">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Pesquisar perguntas..."
                  className="w-full rounded-lg bg-background pl-8 md:w-[300px] lg:w-[450px]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {filteredFaqItems.length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                  {filteredFaqItems.map((item, index) => (
                    <AccordionItem key={index} value={`item-${index}`}>
                      <AccordionTrigger className="text-left">{item.question}</AccordionTrigger>
                      <AccordionContent>
                        <p className="text-muted-foreground">{item.answer}</p>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  Nenhuma pergunta encontrada para "{searchTerm}".
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
