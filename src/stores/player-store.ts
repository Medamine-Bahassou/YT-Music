import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Track {
  id: string
  title: string
  artist: string
  thumbnail: string
  duration: string
  durationSeconds: number
  url: string
}

type Tab = 'search' | 'favorites'

interface PlayerState {
  currentTrack: Track | null
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  isMuted: boolean
  repeatMode: 'off' | 'one'
  searchResults: Track[]
  isSearching: boolean
  searchQuery: string
  activeTab: Tab
  favorites: Track[]
  
  setSearchResults: (results: Track[]) => void
  setIsSearching: (isSearching: boolean) => void
  setSearchQuery: (query: string) => void
  setActiveTab: (tab: Tab) => void
  addToFavorites: (track: Track) => void
  removeFromFavorites: (trackId: string) => void
  clearFavorites: () => void
  isFavorite: (trackId: string) => boolean
  playTrack: (track: Track) => void
  togglePlay: () => void
  setIsPlaying: (isPlaying: boolean) => void
  setCurrentTime: (time: number) => void
  setDuration: (duration: number) => void
  setVolume: (volume: number) => void
  toggleMute: () => void
  toggleRepeat: () => void
  seek: (time: number) => void
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      currentTrack: null,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      volume: 0.7,
      isMuted: false,
      repeatMode: 'off',
      searchResults: [],
      isSearching: false,
      searchQuery: '',
      activeTab: 'search',
      favorites: [],
      
      setSearchResults: (results) => set({ searchResults: results }),
      setIsSearching: (isSearching) => set({ isSearching }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setActiveTab: (activeTab) => set({ activeTab }),
      
      addToFavorites: (track) => set((state) => 
        state.favorites.some(f => f.id === track.id) ? state : { favorites: [...state.favorites, track] }
      ),
      
      removeFromFavorites: (trackId) => set((state) => ({
        favorites: state.favorites.filter(f => f.id !== trackId)
      })),
      
      clearFavorites: () => set({ favorites: [] }),
      isFavorite: (trackId) => get().favorites.some(f => f.id === trackId),
      
      playTrack: (track) => set({ currentTrack: track, isPlaying: true, currentTime: 0 }),
      togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
      setIsPlaying: (isPlaying) => set({ isPlaying }),
      setCurrentTime: (currentTime) => set({ currentTime }),
      setDuration: (duration) => set({ duration }),
      setVolume: (volume) => set({ volume, isMuted: volume === 0 }),
      toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
      toggleRepeat: () => set((state) => {
        const modes: Array<'off' | 'one'> = ['off', 'one']
        return { repeatMode: modes[(modes.indexOf(state.repeatMode) + 1) % modes.length] }
      }),
      seek: (currentTime) => set({ currentTime }),
    }),
    {
      name: 'yt-music-player',
      partialize: (state) => ({ favorites: state.favorites, volume: state.volume }),
    }
  )
)
