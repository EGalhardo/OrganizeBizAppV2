"use client"

import type React from "react"

import { useState } from "react"
import { Search, X, Filter, ChevronDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

interface EnhancedSearchProps {
  onSearch: (query: string, filters: Record<string, string[]>) => void
  placeholder?: string
  filterOptions?: {
    label: string
    key: string
    options: { value: string; label: string }[]
  }[]
  className?: string
}

export function EnhancedSearch({ onSearch, placeholder = "Buscar...", filterOptions, className }: EnhancedSearchProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({})
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
    onSearch(e.target.value, activeFilters)
  }

  const handleClearSearch = () => {
    setSearchQuery("")
    onSearch("", activeFilters)
  }

  const handleFilterChange = (key: string, value: string, checked: boolean) => {
    setActiveFilters((prevFilters) => {
      const newFilters = { ...prevFilters }
      if (checked) {
        newFilters[key] = [...(newFilters[key] || []), value]
      } else {
        newFilters[key] = (newFilters[key] || []).filter((item) => item !== value)
        if (newFilters[key].length === 0) {
          delete newFilters[key]
        }
      }
      onSearch(searchQuery, newFilters)
      return newFilters
    })
  }

  const hasActiveFilters = Object.keys(activeFilters).some((key) => activeFilters[key].length > 0)

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder={placeholder}
          value={searchQuery}
          onChange={handleSearchChange}
          className="pl-9 pr-8"
        />
        {searchQuery && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:bg-transparent"
            onClick={handleClearSearch}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Limpar busca</span>
          </Button>
        )}
      </div>

      {filterOptions && filterOptions.length > 0 && (
        <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="relative bg-transparent">
              <Filter className="h-4 w-4 mr-2" />
              Filtros
              {hasActiveFilters && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500" />
                </span>
              )}
              <ChevronDown className={cn("ml-2 h-4 w-4 transition-transform", isFilterOpen && "rotate-180")} />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-4">
            <div className="grid gap-4">
              <h4 className="font-medium text-lg">Filtrar por</h4>
              <Separator />
              {filterOptions.map((filterGroup) => (
                <div key={filterGroup.key} className="grid gap-2">
                  <Label className="font-semibold text-base">{filterGroup.label}</Label>
                  {filterGroup.options.map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                      <Checkbox
                        id={`${filterGroup.key}-${option.value}`}
                        checked={activeFilters[filterGroup.key]?.includes(option.value) || false}
                        onCheckedChange={(checked) => handleFilterChange(filterGroup.key, option.value, !!checked)}
                      />
                      <label
                        htmlFor={`${filterGroup.key}-${option.value}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {option.label}
                      </label>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}
