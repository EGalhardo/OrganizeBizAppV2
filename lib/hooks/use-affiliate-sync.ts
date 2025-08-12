"use client"

import { useEffect } from "react"
import { useAuth } from "@/lib/contexts/app-context"
import { usePageData } from "./use-page-data"
import { dataSyncManager } from "@/lib/utils/data-sync"

export function useAffiliateSync() {
  const { user } = useAuth()

  const { data: subscriptionData } = usePageData({
    table: "subscriptions",
    select: "*",
  })

  const { addItem: addEarning } = usePageData({
    table: "affiliate_earnings",
    select: "*",
  })

  const { addItem: addReferral } = usePageData({
    table: "referrals",
    select: "*",
  })

  useEffect(() => {
    // Sincronizar dados entre sistema de assinatura e afiliados
    const handleSubscriptionChange = async (subscriptionEvent: any) => {
      const { subscription, action } = subscriptionEvent.detail

      if (action === "created" && subscription.referrer_id) {
        // Nova assinatura através de afiliado
        await addReferral({
          referrer_id: subscription.referrer_id,
          referred_user_id: subscription.user_id,
          referred_user_name: subscription.user_name,
          referred_user_email: subscription.user_email,
          subscription_plan: subscription.plan_type,
          status: "active",
        })

        // Adicionar comissão inicial
        await addEarning({
          referrer_id: subscription.referrer_id,
          referral_id: subscription.id,
          amount: 100, // Kz 100 por nova assinatura
          earning_type: "signup_bonus",
          description: "Bônus por nova assinatura",
        })
      }

      if (action === "renewed" && subscription.referrer_id) {
        // Renovação de assinatura - comissão recorrente
        await addEarning({
          referrer_id: subscription.referrer_id,
          referral_id: subscription.id,
          amount: 100, // Kz 100 por renovação
          earning_type: "monthly_commission",
          description: "Comissão mensal por renovação",
        })
      }
    }

    // Escutar mudanças nas assinaturas
    const unsubscribe = dataSyncManager.onPageDataSync(handleSubscriptionChange)

    return unsubscribe
  }, [addEarning, addReferral])

  // Função para processar nova indicação
  const processReferral = async (referrerCode: string, newUserId: string, subscriptionData: any) => {
    try {
      // Criar registro de indicação
      const referral = await addReferral({
        referrer_id: referrerCode,
        referred_user_id: newUserId,
        referred_user_name: subscriptionData.user_name,
        referred_user_email: subscriptionData.user_email,
        subscription_plan: subscriptionData.plan_type,
        status: "active",
      })

      // Adicionar comissão
      await addEarning({
        referrer_id: referrerCode,
        referral_id: referral.id,
        amount: 100,
        earning_type: "signup_bonus",
        description: "Bônus por nova assinatura via afiliado",
      })

      // Sincronizar dados
      dataSyncManager.syncPageData("affiliates", ["afiliados", "indicados", "total-ganho"], {
        action: "new_referral",
        referral,
      })

      return referral
    } catch (error) {
      console.error("Erro ao processar indicação:", error)
      return null
    }
  }

  return {
    processReferral,
  }
}
