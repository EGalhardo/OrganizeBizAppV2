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
          width={240}
          height={135}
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
          width={240}
          height={135}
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
          width={240}
          height={135}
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
        <h3 className="text-base font-bold">Clique em 'Iniciar'</h3>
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

  return (
    <div className="flex h-screen items-center justify-center bg-white p-0.5 md:p-1">
      <Card
        className={cn(
          "w-full max-w-xs md:max-w-md lg:max-w-lg",
          (currentStep === 0 || currentStep === 1 || currentStep === 2 || currentStep === 3) && "border-0 shadow-none",
        )}
      >
        <CardContent className="flex flex-col items-center justify-center py-0.5 px-1 md:p-1.5">
          {onboardingSteps[currentStep].content}
        </CardContent>
        <CardHeader className="text-center py-0.5 md:py-1">
          <CardTitle className="text-sm md:text-base font-bold text-primary">
            {onboardingSteps[currentStep].title}
          </CardTitle>
          <CardDescription className="mt-0.5 text-xs md:text-xs text-muted-foreground">
            {onboardingSteps[currentStep].description}
          </CardDescription>
          <div className="mt-0.5">
            <Progress value={progressValue} className="h-0.5" />
            <p className="mt-0.5 text-xs text-muted-foreground">
              Passo {currentStep + 1} de {onboardingSteps.length}
            </p>
          </div>
        </CardHeader>
        <CardFooter className="flex justify-between p-1.5 md:p-2">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className={cn(currentStep === 0 && "opacity-50 cursor-not-allowed", "text-xs px-1.5 py-0.5")}
          >
            <ArrowLeftIcon className="mr-1 h-2 w-2" />
            Anterior
          </Button>
          <Button onClick={handleNext} className="text-xs px-1.5 py-0.5">
            {currentStep === onboardingSteps.length - 1 ? "Iniciar" : "Próximo"}
            <ArrowRightIcon className="ml-1 h-2 w-2" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
