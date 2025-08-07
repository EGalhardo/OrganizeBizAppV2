import { PackageX } from 'lucide-react'
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  title: string
  description: string
  buttonText?: string
  onButtonClick?: () => void
}

export function EmptyState({ title, description, buttonText, onButtonClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <PackageX className="h-16 w-16 text-muted-foreground mb-4" />
      <h2 className="text-2xl font-semibold text-foreground mb-2">{title}</h2>
      <p className="text-muted-foreground max-w-md mb-6">{description}</p>
      {buttonText && onButtonClick && (
        <Button onClick={onButtonClick}>{buttonText}</Button>
      )}
    </div>
  )
}
