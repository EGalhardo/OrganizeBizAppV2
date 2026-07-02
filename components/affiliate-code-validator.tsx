"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase"

interface AffiliateCodeValidatorProps {
  code: string
  onValidation?: (isValid: boolean, affiliateData?: any) => void
}

export function AffiliateCodeValidator({ code, onValidation }: AffiliateCodeValidatorProps) {
  const [isValidating, setIsValidating] = useState(false)
  const [isValid, setIsValid] = useState<boolean | null>(null)
  const [affiliateData, setAffiliateData] = useState<any>(null)

  useEffect(() => {
    if (!code) {
      setIsValid(null)
      setAffiliateData(null)
      onValidation?.(false)
      return
    }

    const validateCode = async () => {
      setIsValidating(true)
      try {
        const { data, error } = await supabase
          .from("affiliates")
          .select("id, affiliate_code, user_id, status, commission_rate")
          .eq("affiliate_code", code)
          .eq("status", "active")
          .single()

        if (data && !error) {
          setIsValid(true)
          setAffiliateData(data)
          onValidation?.(true, data)
        } else {
          setIsValid(false)
          setAffiliateData(null)
          onValidation?.(false)
        }
      } catch (error) {
        console.error("Error validating affiliate code:", error)
        setIsValid(false)
        setAffiliateData(null)
        onValidation?.(false)
      } finally {
        setIsValidating(false)
      }
    }

    const debounceTimer = setTimeout(validateCode, 500)
    return () => clearTimeout(debounceTimer)
  }, [code, onValidation])

  if (!code) return null

  return (
    <div className="flex items-center gap-2 mt-2">
      {isValidating ? (
        <Badge variant="secondary" className="flex items-center gap-1">
          <Loader2 className="h-3 w-3 animate-spin" />
          Validando...
        </Badge>
      ) : isValid === true ? (
        <Badge variant="default" className="flex items-center gap-1 bg-green-100 text-green-800 border-green-200">
          <CheckCircle className="h-3 w-3" />
          Código válido - {affiliateData?.commission_rate}% comissão
        </Badge>
      ) : isValid === false ? (
        <Badge variant="destructive" className="flex items-center gap-1">
          <XCircle className="h-3 w-3" />
          Código inválido ou inativo
        </Badge>
      ) : null}
    </div>
  )
}
