import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tag, Percent, Lightbulb, BookOpen, Info } from 'lucide-react'

export default function TributacaoEspecialPage() {
  const specialTaxationTopics = [
    {
      title: "Regimes Simplificados",
      description: "Informações sobre regimes fiscais simplificados para pequenos negócios.",
      icon: Tag,
    },
    {
      title: "Incentivos Fiscais",
      description: "Benefícios e incentivos fiscais para investimentos em setores específicos.",
      icon: Percent,
    },
    {
      title: "Tributação de Setores Específicos",
      description: "Regras fiscais aplicáveis a indústrias como petróleo, diamantes, etc.",
      icon: Lightbulb,
    },
    {
      title: "Acordos de Dupla Tributação",
      description: "Entenda como funcionam os acordos para evitar a dupla tributação internacional.",
      icon: BookOpen,
    },
    {
      title: "Consultoria em Tributação Especial",
      description: "Aconselhamento especializado sobre regimes fiscais complexos e específicos.",
      icon: Info,
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Tributação Especial</CardTitle>
              <CardDescription>
                Explore regimes fiscais específicos, incentivos e acordos de dupla tributação.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {specialTaxationTopics.map((topic, index) => {
                const Icon = topic.icon
                return (
                  <Card key={index} className="flex flex-col">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                      <div className="p-3 rounded-full bg-red-100 text-red-600">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="grid gap-0.5">
                        <CardTitle className="text-lg">{topic.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 text-sm text-muted-foreground">
                      {topic.description}
                    </CardContent>
                    <div className="p-4 border-t">
                      <Button className="w-full">
                        Saiba Mais
                      </Button>
                    </div>
                  </Card>
                )
              })}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
