import { LoadingSpinner } from "@/components/loading-spinner"

export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <LoadingSpinner />
    </div>
  )
}
