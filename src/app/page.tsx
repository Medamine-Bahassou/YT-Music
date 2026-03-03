'use client'

import { usePlayerStore } from '@/stores/player-store'
import { SearchBar } from '@/components/player/SearchBar'
import { TrackList } from '@/components/player/TrackList'
import { PlayerBar } from '@/components/player/PlayerBar'
import { Music, Heart } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tab = 'search' | 'favorites'

export default function Home() {
  const { 
    searchResults, 
    searchQuery, 
    favorites, 
    activeTab, 
    setActiveTab,
    isSearching 
  } = usePlayerStore()
  
  const hasSearchResults = searchResults.length > 0
  const hasFavorites = favorites.length > 0
  
  return (
    <div className="min-h-screen bg-[#121212] flex flex-col">
      {/* Main content */}
      <div className="flex flex-1 overflow-hidden pb-20">
        <main className="flex-1 overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 z-20 bg-[#121212] border-b border-[#282828]">
            <div className="flex items-center justify-between p-3">
              {/* Logo */}
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-[#1db954] rounded-md flex items-center justify-center">
                  <Music className="w-4 h-4 text-black" />
                </div>
                <span className="text-sm font-bold text-white">YT Music</span>
              </div>
              
              {/* Tabs */}
              <div className="flex items-center gap-1 bg-[#282828] rounded-md p-0.5">
                <button
                  onClick={() => setActiveTab('search')}
                  className={cn(
                    "px-4 py-1.5 rounded-md text-xs font-medium transition-colors",
                    activeTab === 'search' 
                      ? "bg-[#1db954] text-black" 
                      : "text-[#b3b3b3] hover:text-white"
                  )}
                >
                  Search
                </button>
                <button
                  onClick={() => setActiveTab('favorites')}
                  className={cn(
                    "px-4 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5",
                    activeTab === 'favorites' 
                      ? "bg-[#1db954] text-black" 
                      : "text-[#b3b3b3] hover:text-white"
                  )}
                >
                  <Heart className={cn("w-3 h-3", activeTab === 'favorites' && "fill-current")} />
                  Favorites
                  {hasFavorites && (
                    <span className={cn(
                      "text-[10px] font-bold px-1.5 rounded-full",
                      activeTab === 'favorites' ? "bg-black/20" : "bg-[#1db954] text-black"
                    )}>
                      {favorites.length}
                    </span>
                  )}
                </button>
              </div>
              
              {/* Saved count */}
              <div className="text-[10px] text-[#b3b3b3]">
                {favorites.length} saved
              </div>
            </div>
          </div>
          
          {/* Content */}
          <div className="p-4">
            {activeTab === 'search' && (
              <>
                {/* Search bar */}
                <div className="mb-4 max-w-md mx-auto">
                  <SearchBar />
                </div>
                
                {/* Empty state */}
                {!searchQuery && !hasSearchResults && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-[#282828] rounded-full flex items-center justify-center mx-auto mb-4">
                      <Music className="w-8 h-8 text-[#1db954]" />
                    </div>
                    <h2 className="text-lg font-bold text-white mb-1">Search Music</h2>
                    <p className="text-xs text-[#b3b3b3] max-w-sm mx-auto">
                      Find songs or paste a YouTube URL
                    </p>
                  </div>
                )}
                
                {/* Loading state */}
                {isSearching && !hasSearchResults && (
                  <div className="text-center py-8">
                    <div className="w-8 h-8 border-2 border-[#1db954] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-xs text-[#b3b3b3]">Searching...</p>
                  </div>
                )}
                
                {/* Search results */}
                {hasSearchResults && (
                  <div className="bg-[#181818] rounded-md max-w-3xl mx-auto">
                    <div className="px-3 py-2 border-b border-[#282828]">
                      <h3 className="text-xs font-bold text-white">
                        {searchResults.length} Results
                      </h3>
                    </div>
                    <TrackList tracks={searchResults} />
                  </div>
                )}
              </>
            )}
            
            {activeTab === 'favorites' && (
              <div className="max-w-3xl mx-auto">
                {!hasFavorites ? (
                  <div className="text-center py-12 bg-[#181818] rounded-md">
                    <Heart className="w-12 h-12 text-[#282828] mx-auto mb-3" />
                    <h3 className="text-sm font-bold text-white mb-1">No favorites yet</h3>
                    <p className="text-[10px] text-[#b3b3b3] mb-4">Click the heart icon to save songs</p>
                    <button
                      onClick={() => setActiveTab('search')}
                      className="bg-[#1db954] text-black text-xs font-medium px-4 py-1.5 rounded-full hover:bg-[#1ed760] transition-colors"
                    >
                      Search for songs
                    </button>
                  </div>
                ) : (
                  <div className="bg-[#181818] rounded-md">
                    <div className="px-3 py-2 border-b border-[#282828]">
                      <h3 className="text-xs font-bold text-white">
                        {favorites.length} Saved Songs
                      </h3>
                    </div>
                    <TrackList tracks={favorites} />
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
      
      <PlayerBar />
    </div>
  )
}
