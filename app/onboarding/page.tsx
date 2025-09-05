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
      <div className="space-y-1 text-center">
        <Image
          src="/images/passo1.jpg"
          alt="Homem preocupado com papéis espalhados"
          width={300}
          height={169}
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
      <div className="space-y-1 text-center">
        <Image
          src="/images/passo2.jpg"
          alt="Mulher frustrada com gráficos de crescimento"
          width={300}
          height={169}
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
      <div className="space-y-1 text-center">
        <Image
          src="/images/passo3.jpg"
          alt="Homem sorrindo com aplicativo OrganizeBiz no celular"
          width={300}
          height={169}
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
      <div className="space-y-2 text-center">
        <h3 className="text-lg font-bold">Clique em 'Iniciar'</h3>
        <p className="text-sm text-muted-foreground">Comece a sua jornada com o Organize Biz!</p>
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
    <div className="flex h-screen items-center justify-center bg-white p-1 md:p-2">
      <Card
        className={cn(
          "w-full max-w-sm md:max-w-lg lg:max-w-xl",
          (currentStep === 0 || currentStep === 1 || currentStep === 2 || currentStep === 3) && "border-0 shadow-none",
        )}
      >
        <CardContent className="flex flex-col items-center justify-center py-1 px-2 md:p-2">
          {onboardingSteps[currentStep].content}
        </CardContent>
        <CardHeader className="text-center py-1 md:py-2">
          <CardTitle className="text-base md:text-lg font-bold text-primary">
            {onboardingSteps[currentStep].title}
          </CardTitle>
          <CardDescription className="mt-1 text-xs md:text-sm text-muted-foreground">
            {onboardingSteps[currentStep].description}
          </CardDescription>
          <div className="mt-1">
            <Progress value={progressValue} className="h-1" />
            <p className="mt-1 text-xs text-muted-foreground">
              Passo {currentStep + 1} de {onboardingSteps.length}
            </p>
          </div>
        </CardHeader>
        <CardFooter className="flex justify-between p-2 md:p-3">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className={cn(currentStep === 0 && "opacity-50 cursor-not-allowed", "text-xs px-2 py-1")}
          >
            <ArrowLeftIcon className="mr-1 h-2.5 w-2.5" />
            Anterior
          </Button>
          <Button onClick={handleNext} className="text-xs px-2 py-1">
            {currentStep === onboardingSteps.length - 1 ? "Iniciar" : "Próximo"}
            <ArrowRightIcon className="ml-1 h-2.5 w-2.5" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
