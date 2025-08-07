import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, ArrowRight } from 'lucide-react'
import Link from "next/link"

export default function OnboardingPage() {
  const onboardingSteps = [
    {
      title: "Configurar Perfil da Empresa",
      description: "Adicione informações básicas da sua empresa, como nome, NIF e endereço.",
      completed: true,
    },
    {
      title: "Adicionar Primeiros Itens ao Estoque",
      description: "Comece a cadastrar seus produtos ou serviços para gerenciar o estoque.",
      completed: false,
    },
    {
      title: "Registrar Primeira Transação de Caixa",
      description: "Lance uma entrada ou saída para iniciar o controle do seu fluxo de caixa.",
      completed: false,
    },
    {
      title: "Cadastrar Primeiro Cliente",
      description: "Adicione um cliente para começar a gerenciar seu relacionamento.",
      completed: false,
    },
    {
      title: "Explorar Relatórios e Análises",
      description: "Descubra insights sobre o desempenho do seu negócio.",
      completed: false,
    },
  ]

  const completedStepsCount = onboardingSteps.filter(step => step.completed).length
  const totalSteps = onboardingSteps.length

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Bem-vindo ao OrganizeBiz!</CardTitle>
              <CardDescription className="max-w-lg text-balance leading-relaxed">
                Vamos configurar sua conta e começar a organizar seu negócio.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">Seu Progresso: {completedStepsCount}/{totalSteps} passos concluídos</h3>
                <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                  <div
                    className="bg-blue-600 h-2.5 rounded-full"
                    style={{ width: `${(completedStepsCount / totalSteps) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="grid gap-4">
                {onboardingSteps.map((step, index) => (
                  <Card key={index} className="p-4 flex items-center gap-4">
                    {step.completed ? (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    ) : (
                      <div className="h-6 w-6 rounded-full border-2 border-gray-300 flex items-center justify-center text-sm font-bold text-gray-500">
                        {index + 1}
                      </div>
                    )}
                    <div className="flex-1">
                      <h4 className={`font-semibold ${step.completed ? "text-muted-foreground line-through" : "text-foreground"}`}>
                        {step.title}
                      </h4>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                    </div>
                    {!step.completed && (
                      <Button variant="outline" size="sm">
                        Iniciar <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    )}
                  </Card>
                ))}
              </div>

              {completedStepsCount === totalSteps && (
                <div className="mt-8 text-center">
                  <h3 className="text-xl font-semibold text-green-600 mb-4">Parabéns! Você concluiu o onboarding.</h3>
                  <Link href="/inicio">
                    <Button>
                      Ir para o Painel Principal <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
