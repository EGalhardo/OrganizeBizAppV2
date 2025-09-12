"use client"

import { Button } from "@/components/ui/button"
import { TestTube2 } from "lucide-react"
import Link from "next/link"

export function UXTestingButton() {
  return (
    <div className="flex flex-col items-center gap-4 p-6 border rounded-lg bg-card">
      <div className="flex items-center gap-2">
        <TestTube2 className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Simulações de UX</h3>
      </div>
      <p className="text-sm text-muted-foreground text-center">
        Execute simulações completas do sistema para identificar problemas de experiência do usuário
      </p>
      <Link href="/ux-testing">
        <Button size="lg" className="w-full">
          Executar Simulações UX
        </Button>
      </Link>
    </div>
  )
}
