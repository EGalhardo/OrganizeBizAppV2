"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

export type VoiceCommandState = "inactive" | "listening" | "processing"

export interface VoiceCommand {
  transcript: string
  confidence: number
  timestamp: Date
}

export interface UseVoiceCommandsReturn {
  state: VoiceCommandState
  isSupported: boolean
  toggleListening: () => void
  lastCommand: VoiceCommand | null
}

export function useVoiceCommands(): UseVoiceCommandsReturn {
  const [state, setState] = useState<VoiceCommandState>("inactive")
  const [isSupported, setIsSupported] = useState(false)
  const [lastCommand, setLastCommand] = useState<VoiceCommand | null>(null)
  const { toast } = useToast()
  const router = useRouter()

  const recognitionRef = useRef<any>(null)

  const navigationCommands = {
    "ir para início": "/inicio",
    "ir para home": "/inicio",
    "ir para análise": "/analise",
    "ir para dashboard": "/analise",
    "ir para relatórios": "/relatorios",
    "ir para metas": "/metas",
    "ir para objetivos": "/metas",
    "ir para caixa": "/caixa",
    "ir para financeiro": "/caixa",
    "ir para estoque": "/estoque",
    "ir para produtos": "/estoque",
    "ir para clientes": "/clientes",
    "ir para trabalhadores": "/trabalhadores",
    "ir para funcionários": "/trabalhadores",
  }

  const checkPermissionsAndContext = useCallback(async () => {
    console.log("[v0] Checking permissions and secure context...")

    // Check if we're in a secure context (HTTPS)
    if (!window.isSecureContext) {
      console.log("[v0] Not in secure context (HTTPS required)")
      toast({
        title: "HTTPS Necessário",
        description: "Comando de voz requer conexão segura (HTTPS). Acesse via HTTPS para usar esta funcionalidade.",
        variant: "destructive",
      })
      return false
    }

    // Check if getUserMedia is available
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.log("[v0] getUserMedia not available")
      toast({
        title: "Não suportado",
        description: "Seu navegador não suporta acesso ao microfone",
        variant: "destructive",
      })
      return false
    }

    try {
      // Request microphone permission explicitly
      console.log("[v0] Requesting microphone permission...")
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      console.log("[v0] Microphone permission granted")

      // Stop the stream immediately as we only needed permission
      stream.getTracks().forEach((track) => track.stop())
      return true
    } catch (error: any) {
      console.log("[v0] Microphone permission denied or error:", error)

      if (error.name === "NotAllowedError") {
        toast({
          title: "Permissão Necessária",
          description:
            "Para usar comandos de voz, permita acesso ao microfone nas configurações do navegador e recarregue a página.",
          variant: "destructive",
        })
      } else if (error.name === "NotFoundError") {
        toast({
          title: "Microfone não encontrado",
          description: "Nenhum microfone foi detectado no seu dispositivo",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Erro de permissão",
          description: `Erro ao acessar microfone: ${error.message}`,
          variant: "destructive",
        })
      }
      return false
    }
  }, [toast])

  const processCommand = useCallback(
    (transcript: string) => {
      console.log("[v0] Processing voice command:", transcript)
      const command = transcript.toLowerCase().trim()

      // Check for navigation commands
      for (const [voiceCommand, route] of Object.entries(navigationCommands)) {
        if (command.includes(voiceCommand)) {
          console.log("[v0] Navigation command matched:", voiceCommand, "->", route)
          router.push(route)
          toast({
            title: "Navegando",
            description: `Indo para ${voiceCommand.replace("ir para ", "")}`,
          })
          return true
        }
      }

      // Command not recognized
      console.log("[v0] Command not recognized:", command)
      toast({
        title: "Comando não reconhecido",
        description: "Tente comandos como 'ir para início' ou 'ir para análise'",
        variant: "destructive",
      })
      return false
    },
    [router, toast],
  )

  useEffect(() => {
    console.log("[v0] Initializing voice commands...")
    if (typeof window !== "undefined") {
      if (!window.isSecureContext) {
        console.log("[v0] Not in secure context, voice commands disabled")
        setIsSupported(false)
        return
      }

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        console.log("[v0] SpeechRecognition API available")
        setIsSupported(true)
        const recognition = new SpeechRecognition()

        recognition.continuous = false
        recognition.interimResults = false
        recognition.lang = "pt-BR"
        recognition.maxAlternatives = 1

        recognition.onstart = () => {
          console.log("[v0] Recognition started")
          setState("listening")
          toast({
            title: "Comando de voz ativado",
            description: "Fale agora! Exemplo: 'ir para início'",
          })
        }

        recognition.onresult = (event: any) => {
          const result = event.results[0]
          const transcript = result[0].transcript
          const confidence = result[0].confidence

          console.log("[v0] Recognition result:", { transcript, confidence })

          const command: VoiceCommand = {
            transcript,
            confidence,
            timestamp: new Date(),
          }

          setLastCommand(command)
          setState("processing")

          // Process the command
          processCommand(transcript)

          // Return to inactive state
          setTimeout(() => {
            console.log("[v0] Returning to inactive state")
            setState("inactive")
          }, 1000)
        }

        recognition.onerror = (event: any) => {
          console.log("[v0] Recognition error:", event.error)
          setState("inactive")
          if (event.error === "not-allowed") {
            console.log("[v0] Microphone permission denied")
            toast({
              title: "Permissão negada",
              description: "Recarregue a página e permita acesso ao microfone quando solicitado",
              variant: "destructive",
            })
          } else {
            console.log("[v0] Other recognition error:", event.error)
            toast({
              title: "Erro no reconhecimento",
              description: `Erro: ${event.error}`,
              variant: "destructive",
            })
          }
        }

        recognition.onend = () => {
          console.log("[v0] Recognition ended")
          setState("inactive")
        }

        recognitionRef.current = recognition
        console.log("[v0] Recognition initialized successfully")
      } else {
        console.log("[v0] SpeechRecognition API not available")
        setIsSupported(false)
      }
    }
  }, [toast, processCommand])

  const toggleListening = useCallback(async () => {
    console.log("[v0] toggleListening called, current state:", state, "isSupported:", isSupported)

    if (!isSupported || !recognitionRef.current) {
      console.log("[v0] Voice recognition not supported or not initialized")
      toast({
        title: "Não suportado",
        description: "Reconhecimento de voz não está disponível neste navegador ou requer HTTPS",
        variant: "destructive",
      })
      return
    }

    if (state === "listening") {
      // Stop listening
      console.log("[v0] Stopping voice recognition")
      recognitionRef.current.stop()
      setState("inactive")
      toast({
        title: "Comando de voz desativado",
        description: "Clique no microfone para ativar novamente",
      })
    } else if (state === "inactive") {
      const hasPermission = await checkPermissionsAndContext()
      if (!hasPermission) {
        console.log("[v0] Permission check failed, cannot start recognition")
        return
      }

      // Start listening
      console.log("[v0] Starting voice recognition")
      try {
        recognitionRef.current.start()
        console.log("[v0] Recognition start() called successfully")
      } catch (error) {
        console.log("[v0] Error starting recognition:", error)
        toast({
          title: "Erro ao ativar",
          description: "Não foi possível ativar o comando de voz. Verifique as permissões do microfone.",
          variant: "destructive",
        })
      }
    }
  }, [isSupported, state, toast, checkPermissionsAndContext])

  return {
    state,
    isSupported,
    toggleListening,
    lastCommand,
  }
}

declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}
