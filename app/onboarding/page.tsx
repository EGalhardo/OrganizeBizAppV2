"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import Image from "next/image"
import { PublicRoute } from "@/components/auth-guard"

const onboardingSteps = [
  {
    title: "Desorganização!",
    description: "Negócio desorganizado e gastos excessivos...",
    content: (
      <div className="space-y-4 text-center">
        <Image
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/E1.jpg-yIcLIY3cLE5E6K7XHgkcBtibiDAAvJ.jpeg"
          alt="Homem preocupado com papéis espalhados"
          width={500}
          height={300}
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 400px, 400px"
          style={{
            width: "100%",
            maxHeight: "40vh",
            objectFit: "cover",
          }}
          quality={70}
          className="mx-auto rounded-lg shadow-md max-w-sm md:max-w-md"
        />
        <div className="space-y-2">
          <p className="text-base font-medium text-gray-700">
            Passo {1} de {4}
          </p>
          <div className="h-1 max-w-md mx-auto bg-[#E5E7EB] rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300 ease-out"
              style={{ width: "25%" }}
            />
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "Frustração!",
    description: "A desorganização está afetando o seu crescimento.",
    content: (
      <div className="space-y-4 text-center">
        <Image
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/E2.jpg-oMFWwljmXFAy4b5eXrAO48NrT7kRxY.jpeg"
          alt="Mulher frustrada com gráficos de crescimento"
          width={500}
          height={300}
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 400px, 400px"
          style={{
            width: "100%",
            maxHeight: "40vh",
            objectFit: "cover",
          }}
          quality={70}
          className="mx-auto rounded-lg shadow-md max-w-sm md:max-w-md"
        />
        <div className="space-y-2">
          <p className="text-base font-medium text-gray-700">
            Passo {2} de {4}
          </p>
          <div className="h-1 max-w-md mx-auto bg-[#E5E7EB] rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300 ease-out"
              style={{ width: "50%" }}
            />
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "Sucesso ao seu alcance!",
    description: "Com o OrganizeBiz, você controla seu negócio e alcança resultados.",
    content: (
      <div className="space-y-4 text-center">
        <Image
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Passo%2003%20%281%29.jpg-hWFYxh7GdUtLpYDsHGrC02wIAQX0Vm.jpeg"
          alt="Família feliz e homem de negócios com aplicativo OrganizeBiz"
          width={500}
          height={300}
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 400px, 400px"
          style={{
            width: "100%",
            maxHeight: "40vh",
            objectFit: "cover",
          }}
          quality={70}
          className="mx-auto rounded-lg shadow-md max-w-sm md:max-w-md"
        />
        <div className="space-y-2">
          <p className="text-base font-medium text-gray-700">
            Passo {3} de {4}
          </p>
          <div className="h-1 max-w-md mx-auto bg-[#E5E7EB] rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300 ease-out"
              style={{ width: "75%" }}
            />
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "Pronto para Começar!",
    description: "Registe-se agora e descubra todas as ferramentas que vão ajudar a organizar e crescer o seu negócio.",
    content: (
      <div className="space-y-4 text-center">
        <div
          className="flex items-center justify-center mx-auto rounded-lg shadow-md max-w-sm md:max-w-md bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200"
          style={{ width: "100%", maxHeight: "40vh", height: "300px" }}
        >
          <div className="text-center space-y-3 p-8">
            <div className="w-16 h-16 mx-auto bg-blue-500 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800">Clique em 'Iniciar'</h3>
            <p className="text-base text-gray-600">Comece a sua jornada com o Organize Biz!</p>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-base font-medium text-gray-700">
            Passo {4} de {4}
          </p>
          <div className="h-1 max-w-md mx-auto bg-[#E5E7EB] rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300 ease-out"
              style={{ width: "100%" }}
            />
          </div>
        </div>
      </div>
    ),
  },
]

function OnboardingContent() {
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
    <div className="flex min-h-screen flex-col justify-between bg-white p-4 md:p-6">
      <Card
        className={cn(
          "w-full max-w-lg md:max-w-xl lg:max-w-2xl bg-white mx-auto flex-1 flex flex-col justify-between",
          (currentStep === 0 || currentStep === 1 || currentStep === 2 || currentStep === 3) && "border-0 shadow-none",
        )}
      >
        <CardHeader className="text-center py-2 md:py-4">
          <CardTitle className="text-2xl md:text-3xl font-bold text-gray-900">
            {onboardingSteps[currentStep].title}
          </CardTitle>
          <CardDescription className="mt-2 text-base md:text-lg text-gray-600">
            {onboardingSteps[currentStep].description}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center flex-1 py-4 px-4 md:px-6">
          {onboardingSteps[currentStep].content}
        </CardContent>
        <CardFooter className="flex justify-center gap-4 p-4 md:p-6 mt-auto">
          <Button
            variant="ghost"
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className={cn(
              currentStep === 0 && "opacity-50 cursor-not-allowed",
              "h-10 px-6 text-base font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-50",
            )}
          >
            Anterior
          </Button>
          <Button
            onClick={handleNext}
            className="h-10 px-6 text-base font-medium text-white rounded-lg"
            style={{ backgroundColor: "#1A64EF" }}
          >
            {currentStep === onboardingSteps.length - 1 ? "Iniciar" : "Próximo"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

export default function OnboardingPage() {
  return (
    <PublicRoute>
      <OnboardingContent />
    </PublicRoute>
  )
}
