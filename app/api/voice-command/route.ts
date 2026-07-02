import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { transcript, confidence, timestamp } = await request.json()

    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json({ success: false, message: "Comando de voz inválido" }, { status: 400 })
    }

    const command = transcript.toLowerCase().trim()

    // Navigation commands mapping
    const navigationCommands: Record<string, string> = {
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

    // Check for navigation commands
    for (const [voiceCommand, route] of Object.entries(navigationCommands)) {
      if (command.includes(voiceCommand)) {
        return NextResponse.json({
          success: true,
          message: `Navegando para ${voiceCommand.replace("ir para ", "")}`,
          action: "navigate",
          route,
          intent: "navigation",
          confidence: confidence || 0.8,
        })
      }
    }

    // Command not recognized
    return NextResponse.json({
      success: false,
      message: "Comando não reconhecido. Tente comandos como 'ir para início' ou 'ir para análise'",
      intent: "unknown",
      confidence: confidence || 0.1,
    })
  } catch (error) {
    console.error("Erro ao processar comando de voz:", error)
    return NextResponse.json({ success: false, message: "Erro interno do servidor" }, { status: 500 })
  }
}
