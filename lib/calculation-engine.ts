export interface CalculationResult {
  success: boolean
  result?: number
  error?: string
  metadata?: Record<string, any>
}

export class CalculationEngine {
  static calculateTransactionTotal(quantity: number, unitPrice: number): CalculationResult {
    try {
      if (isNaN(quantity) || isNaN(unitPrice)) {
        return {
          success: false,
          error: "Valores inválidos para cálculo",
        }
      }

      if (quantity <= 0 || unitPrice < 0) {
        return {
          success: false,
          error: "Quantidade deve ser positiva e preço não pode ser negativo",
        }
      }

      const result = Math.round(quantity * unitPrice * 100) / 100 // Round to 2 decimal places

      return {
        success: true,
        result,
        metadata: {
          quantity,
          unitPrice,
          calculatedAt: new Date().toISOString(),
        },
      }
    } catch (error) {
      return {
        success: false,
        error: `Erro no cálculo: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
      }
    }
  }

  static calculateTaxes(baseValue: number, taxRate = 0.14): CalculationResult {
    try {
      if (isNaN(baseValue) || isNaN(taxRate)) {
        return {
          success: false,
          error: "Valores inválidos para cálculo de impostos",
        }
      }

      const taxAmount = Math.round(baseValue * taxRate * 100) / 100
      const totalWithTax = Math.round((baseValue + taxAmount) * 100) / 100

      return {
        success: true,
        result: totalWithTax,
        metadata: {
          baseValue,
          taxRate,
          taxAmount,
          totalWithTax,
        },
      }
    } catch (error) {
      return {
        success: false,
        error: `Erro no cálculo de impostos: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
      }
    }
  }

  static validateCalculation(expected: number, calculated: number, tolerance = 0.01): boolean {
    return Math.abs(expected - calculated) <= tolerance
  }
}
