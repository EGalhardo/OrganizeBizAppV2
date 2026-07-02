export interface ReceiptData {
  id: string
  type: "receita" | "despesa" | "transferencia"
  amount: number
  description: string
  date: string
  paymentMethod: string
  status: string
  metadata?: Record<string, any>
}

export interface ReceiptOptions {
  format: "pdf" | "html" | "json"
  includeQR?: boolean
  includeLogo?: boolean
  template?: "standard" | "detailed" | "minimal"
}

export class ReceiptGenerator {
  static async generateReceipt(
    data: ReceiptData,
    options: ReceiptOptions = { format: "html" },
  ): Promise<{
    success: boolean
    content?: string
    error?: string
    checksum?: string
  }> {
    try {
      // Validate input data
      if (!this.validateReceiptData(data)) {
        return {
          success: false,
          error: "Dados do comprovante inválidos",
        }
      }

      let content: string

      switch (options.format) {
        case "html":
          content = this.generateHTMLReceipt(data, options)
          break
        case "json":
          content = JSON.stringify(data, null, 2)
          break
        case "pdf":
          content = await this.generatePDFReceipt(data, options)
          break
        default:
          return {
            success: false,
            error: "Formato de comprovante não suportado",
          }
      }

      // Generate checksum for integrity
      const checksum = await this.generateChecksum(content)

      return {
        success: true,
        content,
        checksum,
      }
    } catch (error) {
      return {
        success: false,
        error: `Erro na geração do comprovante: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
      }
    }
  }

  private static validateReceiptData(data: ReceiptData): boolean {
    return !!(
      data.id &&
      data.type &&
      typeof data.amount === "number" &&
      data.amount >= 0 &&
      data.description &&
      data.date &&
      data.paymentMethod &&
      data.status
    )
  }

  private static generateHTMLReceipt(data: ReceiptData, options: ReceiptOptions): string {
    const timestamp = new Date().toLocaleString("pt-BR")

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Comprovante - ${data.id}</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px; }
          .content { margin: 20px 0; }
          .footer { margin-top: 30px; font-size: 12px; color: #666; text-align: center; }
          .amount { font-size: 24px; font-weight: bold; color: ${data.type === "receita" ? "#22c55e" : "#ef4444"}; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Comprovante de ${data.type.charAt(0).toUpperCase() + data.type.slice(1)}</h1>
          <p>ID: ${data.id}</p>
        </div>
        <div class="content">
          <p><strong>Descrição:</strong> ${data.description}</p>
          <p><strong>Valor:</strong> <span class="amount">Kz ${data.amount.toFixed(2)}</span></p>
          <p><strong>Data:</strong> ${new Date(data.date).toLocaleDateString("pt-BR")}</p>
          <p><strong>Método de Pagamento:</strong> ${data.paymentMethod}</p>
          <p><strong>Status:</strong> ${data.status}</p>
        </div>
        <div class="footer">
          <p>Comprovante gerado em ${timestamp}</p>
          <p>Este documento é válido e possui integridade verificada</p>
        </div>
      </body>
      </html>
    `
  }

  private static async generatePDFReceipt(data: ReceiptData, options: ReceiptOptions): Promise<string> {
    // For now, return HTML that can be converted to PDF
    return this.generateHTMLReceipt(data, options)
  }

  private static async generateChecksum(content: string): Promise<string> {
    // Simple checksum generation (in production, use crypto.subtle)
    let hash = 0
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16)
  }
}
