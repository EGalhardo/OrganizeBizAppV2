import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { ForecastEngine } from "@/lib/forecast-engine"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { target, horizon, granularity, scenario, explain, confidence } = body

    // Get user from Supabase
    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ success: false, message: "Usuário não autenticado" }, { status: 401 })
    }

    // Validate request
    if (!target || !horizon) {
      return NextResponse.json({ success: false, message: "Parâmetros obrigatórios ausentes" }, { status: 400 })
    }

    // Generate forecast
    const forecastEngine = new ForecastEngine()
    const result = await forecastEngine.generateForecast(
      {
        target,
        horizon,
        granularity: granularity || "mensal",
        scenario: scenario || "base",
        explain: explain || true,
        confidence: confidence || true,
      },
      user.id,
    )

    return NextResponse.json(result)
  } catch (error) {
    console.error("Erro na API de previsão:", error)
    return NextResponse.json({ success: false, message: "Erro interno do servidor" }, { status: 500 })
  }
}
