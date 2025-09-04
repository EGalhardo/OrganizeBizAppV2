"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import Image from "next/image"

const onboardingSteps = [
  {
    title: "Desorganização!",
    description: "Negócio desorganizado e gastos excessivos...",
    image: "/images/passo1.jpg",
    alt: "Desorganização nos negócios",
  },
  {
    title: "Frustração!",
    description: "A desorganização está afetando o seu crescimento.",
    image: "/images/passo2.jpg",
    alt: "Frustração com crescimento limitado",
  },
  {
    title: "Sucesso ao seu alcance!",
    description: "Com o OrganizeBiz, você controla seu negócio e alcança resultados.",
    image: "/images/passo3.jpg",
    alt: "Sucesso com OrganizeBiz",
  },
  {
    title: "Pronto para Começar!",
    description: "Registe-se agora e descubra todas as ferramentas que vão ajudar a organizar e crescer o seu negócio.",
    image: null,
    alt: null,
  },
]

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const router = useRouter()

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      console.log("Onboarding completo! Redirecionando para /inicio...")
      router.push("/inicio")
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const progressValue = ((currentStep + 1) / onboardingSteps.length) * 100
  const currentStepData = onboardingSteps[currentStep]

  return (
    <div className="flex min-h-screen items-start justify-center bg-white p-4 md:items-center">
      <Card className={cn("w-full max-w-sm md:max-w-xl lg:max-w-2xl", "border-0 shadow-none")}>
        <CardContent className="flex flex-col items-center justify-center py-4 px-6 md:p-8 space-y-6">
          <h1 className="text-2xl font-bold text-primary text-center">{currentStepData.title}</h1>

          <p className="text-base text-muted-foreground text-center">{currentStepData.description}</p>

          {currentStepData.image && (
            <div className="w-full h-48 flex items-center justify-center">
              <Image
                src={currentStepData.image || "/placeholder.svg"}
                alt={currentStepData.alt}
                width={400}
                height={192}
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4 text-center">
              <h3 className="text-xl font-bold">Clique em 'Iniciar'</h3>
              <p className="text-base text-muted-foreground">Comece a sua jornada com o Organize Biz!</p>
            </div>
          )}

          <div className="w-full space-y-2">
            <p className="text-sm text-muted-foreground text-center">
              Passo {currentStep + 1} de {onboardingSteps.length}
            </p>
            <Progress value={progressValue} className="h-2 w-full" />
          </div>
        </CardContent>

        <CardFooter className="flex justify-between p-6 md:p-8">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className={cn(currentStep === 0 && "opacity-50 cursor-not-allowed")}
          >
            <ArrowLeftIcon className="mr-2 h-4 w-4" />
            Anterior
          </Button>
          <Button onClick={handleNext}>
            {currentStep === onboardingSteps.length - 1 ? "Iniciar" : "Próximo"}
            <ArrowRightIcon className="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
