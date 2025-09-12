export interface ValidationRule {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  custom?: (value: any) => string | null
}

export interface ValidationSchema {
  [key: string]: ValidationRule
}

export interface ValidationResult {
  isValid: boolean
  errors: Record<string, string>
}

export class FormValidator {
  static validate(data: Record<string, any>, schema: ValidationSchema): ValidationResult {
    const errors: Record<string, string> = {}

    for (const [field, rule] of Object.entries(schema)) {
      const value = data[field]

      // Required field validation
      if (rule.required && (!value || (typeof value === "string" && value.trim() === ""))) {
        errors[field] = `${field} é obrigatório`
        continue
      }

      // Skip other validations if field is empty and not required
      if (!value && !rule.required) continue

      // String validations
      if (typeof value === "string") {
        if (rule.minLength && value.length < rule.minLength) {
          errors[field] = `${field} deve ter pelo menos ${rule.minLength} caracteres`
          continue
        }

        if (rule.maxLength && value.length > rule.maxLength) {
          errors[field] = `${field} deve ter no máximo ${rule.maxLength} caracteres`
          continue
        }

        if (rule.pattern && !rule.pattern.test(value)) {
          errors[field] = `${field} tem formato inválido`
          continue
        }
      }

      // Custom validation
      if (rule.custom) {
        const customError = rule.custom(value)
        if (customError) {
          errors[field] = customError
          continue
        }
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    }
  }

  static validateCurrency(value: string): string | null {
    if (!value) return null
    const numValue = Number.parseFloat(value)
    if (isNaN(numValue) || numValue < 0) {
      return "Valor deve ser um número positivo"
    }
    return null
  }

  static validateQuantity(value: string): string | null {
    if (!value) return null
    const numValue = Number.parseInt(value)
    if (isNaN(numValue) || numValue <= 0) {
      return "Quantidade deve ser um número inteiro positivo"
    }
    return null
  }

  static validateDataIntegrity(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    // Check for null/undefined critical fields
    if (!data || typeof data !== "object") {
      errors.push("Dados inválidos ou corrompidos")
      return { isValid: false, errors }
    }

    // Validate data types
    for (const [key, value] of Object.entries(data)) {
      if (value !== null && value !== undefined) {
        // Check for potential injection attempts
        if (typeof value === "string" && this.containsSuspiciousContent(value)) {
          errors.push(`Campo ${key} contém conteúdo suspeito`)
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  private static containsSuspiciousContent(value: string): boolean {
    const suspiciousPatterns = [/<script/i, /javascript:/i, /on\w+\s*=/i, /eval\s*\(/i, /expression\s*\(/i]

    return suspiciousPatterns.some((pattern) => pattern.test(value))
  }
}
