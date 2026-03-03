'use client'

import { useState, useCallback } from 'react'
import { usePlayerStore } from '@/stores/player-store'
import { Search, X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export function SearchBar() {
  const { setSearchQuery, setSearchResults, setIsSearching, isSearching } = usePlayerStore()
  const [inputValue, setInputValue] = useState('')
  
  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([])
      return
    }
    
    setIsSearching(true)
    setSearchQuery(query)
    
    try {
      const response = await fetch(`/api/youtube/search?q=${encodeURIComponent(query)}`)
      const data = await response.json()
      setSearchResults(data.results || [])
    } catch (error) {
      console.error('Search error:', error)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }, [setSearchQuery, setSearchResults, setIsSearching])
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSearch(inputValue)
  }
  
  const handleClear = () => {
    setInputValue('')
    setSearchQuery('')
    setSearchResults([])
  }
  
  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <div className="relative">
        <Search className={cn(
          "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors",
          isSearching ? "text-[#1db954]" : "text-[#b3b3b3]"
        )} />
        
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Search songs or paste YouTube URL..."
          className="w-full h-10 pl-10 pr-10 bg-[#282828] rounded-full text-white placeholder-[#b3b3b3] text-sm border-2 border-transparent focus:border-[#1db954] focus:outline-none transition-colors"
        />
        
        {isSearching ? (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#b3b3b3] animate-spin" />
        ) : inputValue && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#b3b3b3] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </form>
  )
}
