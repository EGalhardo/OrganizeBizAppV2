"use client"

import { cn } from "@/lib/utils"
import { PackageX } from "lucide-react"
import { Button } from "@/components/ui/button"
import type React from "react"

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ElementType
  title: string
  description: string
  children?: React.ReactNode
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({
  icon: Icon = PackageX,
  title,
  description,
  children,
  className,
  actionLabel,
  onAction,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center bg-gray-50 dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700",
        className,
      )}
      {...props}
    >
      <div className="mb-4 text-blue-500 dark:text-blue-400">
        <Icon className="h-12 w-12" />
      </div>
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-md">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="bg-blue-600 hover:bg-blue-700">
          {actionLabel}
        </Button>
      )}
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}
