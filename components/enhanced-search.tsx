"use client"

import { useState, useEffect, useRef } from "react"
import { Search, X, Loader2 } from 'lucide-react'
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface SearchResult {
  id: string
  title: string
  description: string
  url: string
  category: string
}

interface EnhancedSearchProps {
  placeholder?: string
  onSearch?: (query: string) => Promise<SearchResult[]>
  debounceTime?: number
}

export function EnhancedSearch({
  placeholder = "Pesquisar...",
  onSearch,
  debounceTime = 300,
}: EnhancedSearchProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    if (query.trim() === "") {
      setResults([])
      setLoading(false)
      return
    }

    if (onSearch) {
      setLoading(true)
      debounceRef.current = setTimeout(async () => {
        try {
          const fetchedResults = await onSearch(query)
          setResults(fetchedResults)
        } catch (error) {
          console.error("Erro ao buscar resultados da pesquisa:", error)
          setResults([])
        } finally {
          setLoading(false)
        }
      }, debounceTime)
    }

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [query, debounceTime, onSearch])

  const handleClear = () => {
    setQuery("")
    setResults([])
    setLoading(false)
  }

  const handleSelectResult = (url: string) => {
    window.location.href = url // Or use Next.js router.push
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="relative w-full justify-start text-left font-normal text-muted-foreground sm:pr-12 md:w-40 lg:w-64"
        >
          <Search className="mr-2 h-4 w-4" />
          <span>{placeholder}</span>
          <kbd className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
            <span className="text-xs">⌘</span>K
          </kbd>
        </Button>
      </DialogTrigger>
      <DialogContent className="p-0">
        <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          <div className="flex items-center border-b px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <CommandInput
              placeholder={placeholder}
              value={query}
              onValueChange={setQuery}
              className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
            />
            {query && (
              <Button variant="ghost" size="icon" onClick={handleClear} className="h-8 w-8">
                <X className="h-4 w-4" />
                <span className="sr-only">Limpar pesquisa</span>
              </Button>
            )}
          </div>
          <CommandList>
            {loading && (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            )}
            {!loading && results.length === 0 && query.trim() !== "" && (
              <CommandEmpty>Nenhum resultado encontrado para "{query}".</CommandEmpty>
            )}
            {!loading && results.length > 0 && (
              <CommandGroup heading="Resultados">
                {results.map((result) => (
                  <CommandItem
                    key={result.id}
                    value={result.title}
                    onSelect={() => handleSelectResult(result.url)}
                    className="cursor-pointer"
                  >
                    <div className="flex flex-col">
                      <span>{result.title}</span>
                      <span className="text-xs text-muted-foreground">{result.description}</span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {!loading && query.trim() === "" && (
              <CommandEmpty>Comece a digitar para pesquisar...</CommandEmpty>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
