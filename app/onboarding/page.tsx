"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import Image from "next/image"

const onboardingSteps = [
  {
    title: "Desorganização!",
    description: "Negócio desorganizado e gastos excessivos...",
    content: (
      <div className="space-y-4 text-center">
        <Image
          src="/images/Passo 1.jpg"
          alt="Homem preocupado com papéis espalhados"
          width={600} // Ajustado para menor
          height={337} // Ajustado para menor (mantendo proporção 16:9)
          sizes="100vw"
          style={{
            width: "100%",
            height: "auto",
            objectFit: "contain",
          }}
          quality={70}
          className="mx-auto rounded-lg shadow-md"
        />
      </div>
    ),
  },
  {
    title: "Frustração!",
    description: "A desorganização está afetando o seu crescimento.",
    content: (
      <div className="space-y-4 text-center">
        <Image
          src="/images/Passo 2.jpg"
          alt="Mulher frustrada com gráficos de crescimento"
          width={600} // Ajustado para menor
          height={337} // Ajustado para menor (mantendo proporção 16:9)
          sizes="100vw"
          style={{
            width: "100%",
            height: "auto",
            objectFit: "contain",
          }}
          quality={70}
          className="mx-auto rounded-lg shadow-md"
        />
      </div>
    ),
  },
  {
    title: "Conquiste o Sucesso!",
    description: "Organize Biz: Organize seu negócio, conquiste o sucesso.",
    content: (
      <div className="space-y-4 text-center">
        <Image
          src="/images/Passo 3.jpg"
          alt="Homem sorrindo com aplicativo OrganizeBiz no celular"
          width={600} // Ajustado para menor
          height={337} // Ajustado para menor (mantendo proporção 16:9)
          sizes="100vw"
          style={{
            width: "100%",
            height: "auto",
            objectFit: "contain",
          }}
          quality={70}
          className="mx-auto rounded-lg shadow-md"
        />
      </div>
    ),
  },
  {
    title: "Pronto para Começar!",
    description: "Registe-se agora e descubra todas as ferramentas que vão ajudar a organizar e crescer o seu negócio.",
    content: (
      <div className="space-y-4 text-center">
        <h3 className="text-xl font-bold">Clique em 'Iniciar'</h3> {/* Ajustado para menor */}
        <p className="text-base text-muted-foreground">Comece a sua jornada com o Organize Biz!</p>{" "}
        {/* Ajustado para menor */}
      </div>
    ),
  },
]

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const router = useRouter()

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      console.log("Onboarding completo! Redirecionando para /login...")
      router.push("/login")
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const progressValue = ((currentStep + 1) / onboardingSteps.length) * 100

  return (
    <div className="flex min-h-screen items-start justify-center bg-white p-4 md:items-center">
      <Card
        className={cn(
          "w-full max-w-sm md:max-w-xl lg:max-w-2xl", // Ajustado para menor
          (currentStep === 0 || currentStep === 1 || currentStep === 2 || currentStep === 3) && "border-0 shadow-none",
        )}
      >
        <CardHeader className="text-center py-4 md:py-6">
          <CardTitle className="text-2xl font-bold text-primary">{onboardingSteps[currentStep].title}</CardTitle>{" "}
          {/* Ajustado para menor */}
          <CardDescription className="mt-2 text-base text-muted-foreground">
            {" "}
            {/* Ajustado para menor */}
            {onboardingSteps[currentStep].description}
          </CardDescription>
          <div className="mt-4">
            <Progress value={progressValue} className="h-2" />
            <p className="mt-2 text-sm text-muted-foreground">
              Passo {currentStep + 1} de {onboardingSteps.length}
            </p>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-4 px-6 md:p-8">
          {onboardingSteps[currentStep].content}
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
