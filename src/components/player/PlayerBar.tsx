'use client'

import { useEffect, useRef, useCallback, useState, useMemo } from 'react'
import { usePlayerStore } from '@/stores/player-store'
import { 
  Play, 
  Pause, 
  Repeat, 
  Repeat1,
  Volume2, 
  VolumeX,
  Volume1,
  Heart,
  AlertCircle,
  Radio
} from 'lucide-react'
import { cn } from '@/lib/utils'
import Image from 'next/image'

// YouTube Player API types
declare global {
  interface Window {
    YT: {
      Player: new (
        elementId: string,
        config: {
          height: string
          width: string
          videoId: string
          playerVars?: Record<string, number>
          events?: {
            onReady?: (event: { target: YTPlayer }) => void
            onStateChange?: (event: { data: number; target: YTPlayer }) => void
            onError?: (event: { data: number }) => void
          }
        }
      ) => YTPlayer
      PlayerState: {
        UNSTARTED: number
        ENDED: number
        PLAYING: number
        PAUSED: number
        BUFFERING: number
        CUED: number
      }
    }
    onYouTubeIframeAPIReady: () => void
  }
}

interface YTPlayer {
  playVideo: () => void
  pauseVideo: () => void
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void
  setVolume: (volume: number) => void
  mute: () => void
  unMute: () => void
  getPlayerState: () => number
  getCurrentTime: () => number
  getDuration: () => number
  destroy: () => void
  getVideoData: () => { video_id: string; title: string; author: string; is_live?: boolean }
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function PlayerBar() {
  const playerRef = useRef<YTPlayer | null>(null)
  const timeUpdateRef = useRef<NodeJS.Timeout | null>(null)
  const lastVideoIdRef = useRef<string | null>(null)
  const playerContainerRef = useRef<HTMLDivElement | null>(null)
  
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isPlayerReady, setIsPlayerReady] = useState(false)
  const [isLive, setIsLive] = useState(false)
  const [apiLoaded, setApiLoaded] = useState(false)
  
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    repeatMode,
    setIsPlaying,
    setCurrentTime,
    setDuration,
    setVolume,
    toggleMute,
    toggleRepeat,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
  } = usePlayerStore()
  
  const isCurrentFavorite = currentTrack ? isFavorite(currentTrack.id) : false
  
  // Load YouTube IFrame API
  useEffect(() => {
    if (typeof window === 'undefined') return
    
    const checkAndLoadApi = () => {
      // Check if already loaded
      if (window.YT?.Player) {
        setApiLoaded(true)
        setIsLoading(false)
        return
      }
      
      // Load script
      const tag = document.createElement('script')
      tag.src = 'https://www.youtube.com/iframe_api'
      tag.async = true
      document.getElementsByTagName('script')[0].parentNode?.appendChild(tag)
      
      const originalCallback = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => {
        originalCallback?.()
        setApiLoaded(true)
        setIsLoading(false)
      }
    }
    
    // Use setTimeout to defer state updates outside the effect body
    const timeoutId = setTimeout(checkAndLoadApi, 0)
    
    return () => {
      clearTimeout(timeoutId)
      if (timeUpdateRef.current) clearInterval(timeUpdateRef.current)
    }
  }, [])
  
  // Create hidden player container
  useEffect(() => {
    if (typeof document === 'undefined') return
    
    const existingContainer = document.getElementById('yt-player-container')
    if (!existingContainer) {
      const container = document.createElement('div')
      container.id = 'yt-player-container'
      container.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;pointer-events:none;'
      document.body.appendChild(container)
      playerContainerRef.current = container
    } else {
      playerContainerRef.current = existingContainer
    }
  }, [])
  
  // Initialize player when track changes
  const initPlayer = useCallback((videoId: string) => {
    if (!window.YT?.Player || !playerContainerRef.current) return
    
    // Destroy existing player
    if (playerRef.current) {
      try { playerRef.current.destroy() } catch { /* ignore */ }
      playerRef.current = null
    }
    
    setIsLoading(true)
    setIsPlayerReady(false)
    setError(null)
    setIsLive(false)
    
    const playerId = `yt-player-${Date.now()}`
    const playerElement = document.createElement('div')
    playerElement.id = playerId
    playerContainerRef.current?.appendChild(playerElement)
    
    try {
      playerRef.current = new window.YT.Player(playerId, {
        height: '1',
        width: '1',
        videoId: videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3
        },
        events: {
          onReady: (event) => {
            setIsPlayerReady(true)
            setIsLoading(false)
            setError(null)
            playerRef.current = event.target
            event.target.setVolume(isMuted ? 0 : volume * 100)
            
            const videoDuration = event.target.getDuration()
            const videoData = event.target.getVideoData()
            const liveCheck = videoDuration > 86400 || videoData.is_live || videoDuration === 0
            setIsLive(liveCheck)
            
            if (timeUpdateRef.current) clearInterval(timeUpdateRef.current)
            timeUpdateRef.current = setInterval(() => {
              if (playerRef.current) {
                try {
                  const ct = playerRef.current.getCurrentTime()
                  const d = playerRef.current.getDuration()
                  if (typeof ct === 'number' && !isNaN(ct)) setCurrentTime(ct)
                  if (typeof d === 'number' && !isNaN(d)) {
                    setDuration(d)
                    if (d > 86400 || d === 0) setIsLive(true)
                  }
                } catch { /* ignore */ }
              }
            }, 500)
          },
          onStateChange: (event) => {
            const state = event.data
            if (state === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true)
              setIsLoading(false)
            } else if (state === window.YT.PlayerState.PAUSED) {
              setIsPlaying(false)
            } else if (state === window.YT.PlayerState.ENDED) {
              setIsPlaying(false)
              if (repeatMode === 'one' && playerRef.current && !isLive) {
                playerRef.current.seekTo(0, true)
                playerRef.current.playVideo()
              }
            } else if (state === window.YT.PlayerState.BUFFERING) {
              setIsLoading(true)
            }
          },
          onError: (event) => {
            const errors: Record<number, string> = {
              2: 'Invalid video',
              5: 'Player error',
              100: 'Not found',
              101: 'Embedding disabled',
              150: 'Embedding disabled'
            }
            setError(errors[event.data] || 'Failed to play')
            setIsLoading(false)
          }
        }
      })
    } catch (e) {
      console.error('Failed to create player:', e)
      setError('Failed to initialize')
      setIsLoading(false)
    }
  }, [isMuted, volume, setCurrentTime, setDuration, setIsPlaying, repeatMode, isLive])
  
  // Handle track changes
  const videoId = currentTrack?.id
  useEffect(() => {
    if (!videoId || !apiLoaded) return
    
    if (videoId !== lastVideoIdRef.current) {
      lastVideoIdRef.current = videoId
      const timeoutId = setTimeout(() => initPlayer(videoId), 100)
      return () => clearTimeout(timeoutId)
    }
  }, [videoId, apiLoaded, initPlayer])
  
  // Play/pause control
  useEffect(() => {
    if (!playerRef.current || !isPlayerReady) return
    try {
      isPlaying ? playerRef.current.playVideo() : playerRef.current.pauseVideo()
    } catch { /* ignore */ }
  }, [isPlaying, isPlayerReady])
  
  // Volume control
  useEffect(() => {
    if (!playerRef.current || !isPlayerReady) return
    try {
      if (isMuted) {
        playerRef.current.mute()
      } else {
        playerRef.current.unMute()
        playerRef.current.setVolume(volume * 100)
      }
    } catch { /* ignore */ }
  }, [volume, isMuted, isPlayerReady])
  
  // Cleanup
  useEffect(() => {
    return () => {
      if (timeUpdateRef.current) clearInterval(timeUpdateRef.current)
      if (playerRef.current) {
        try { playerRef.current.destroy() } catch { /* ignore */ }
      }
    }
  }, [])
  
  const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!playerRef.current || duration === 0 || isLive) return
    const rect = e.currentTarget.getBoundingClientRect()
    const newTime = ((e.clientX - rect.left) / rect.width) * duration
    try {
      playerRef.current.seekTo(newTime, true)
      setCurrentTime(newTime)
    } catch { /* ignore */ }
  }, [duration, setCurrentTime, isLive])
  
  const handleVolumeChange = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const newVolume = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    setVolume(newVolume)
  }, [setVolume])
  
  const handlePlayClick = useCallback(() => {
    if (error && currentTrack) {
      setError(null)
      setIsPlaying(true)
    } else {
      setIsPlaying(!isPlaying)
    }
  }, [error, currentTrack, isPlaying, setIsPlaying])
  
  const handleFavoriteClick = useCallback(() => {
    if (!currentTrack) return
    isCurrentFavorite ? removeFromFavorites(currentTrack.id) : addToFavorites(currentTrack)
  }, [currentTrack, isCurrentFavorite, addToFavorites, removeFromFavorites])
  
  const progressPercent = useMemo(() => duration > 0 ? (currentTime / duration) * 100 : 0, [currentTime, duration])
  const volumePercent = isMuted ? 0 : volume * 100
  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2
  const RepeatIcon = repeatMode === 'one' ? Repeat1 : Repeat

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-[#181818] border-t border-[#282828] flex items-center px-4 z-50">
      {/* Track info */}
      <div className="flex items-center gap-3 w-[220px] min-w-0">
        {currentTrack ? (
          <>
            <div className="relative w-12 h-12 flex-shrink-0 rounded overflow-hidden bg-[#282828]">
              <Image 
                src={currentTrack.thumbnail} 
                alt={currentTrack.title} 
                fill 
                className="object-cover" 
                unoptimized 
              />
              {isLoading && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {isLive && (
                <div className="absolute top-0.5 left-0.5 bg-red-600 text-white text-[7px] font-bold px-1 rounded">
                  LIVE
                </div>
              )}
            </div>
            <div className="overflow-hidden min-w-0 flex-1">
              <p className="text-xs font-medium text-white truncate">{currentTrack.title}</p>
              <p className="text-[10px] text-[#b3b3b3] truncate">{currentTrack.artist}</p>
            </div>
            <button 
              onClick={handleFavoriteClick} 
              className={cn("p-1 shrink-0 transition-colors", isCurrentFavorite ? "text-[#1db954]" : "text-[#b3b3b3] hover:text-white")}
            >
              <Heart className={cn("w-3.5 h-3.5", isCurrentFavorite && "fill-current")} />
            </button>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#282828] rounded" />
            <span className="text-xs text-[#b3b3b3]">No track playing</span>
          </div>
        )}
      </div>
      
      {/* Center Controls */}
      <div className="flex-1 flex flex-col items-center gap-1.5 max-w-[600px] mx-auto">
        <div className="flex items-center gap-4">
          {!isLive && (
            <button 
              onClick={toggleRepeat} 
              className={cn("p-1 transition-colors", repeatMode !== 'off' ? "text-[#1db954]" : "text-[#b3b3b3] hover:text-white")}
            >
              <RepeatIcon className="w-4 h-4" />
            </button>
          )}
          
          <button
            onClick={handlePlayClick}
            disabled={!currentTrack || isLoading}
            className="w-9 h-9 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : error ? (
              <AlertCircle className="w-4 h-4 text-red-500" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4 text-black fill-current" />
            ) : (
              <Play className="w-4 h-4 text-black fill-current ml-0.5" />
            )}
          </button>
          
          {!isLive && (
            <button 
              onClick={toggleRepeat} 
              className={cn("p-1 transition-colors", repeatMode !== 'off' ? "text-[#1db954]" : "text-[#b3b3b3] hover:text-white")}
            >
              <RepeatIcon className="w-4 h-4" />
            </button>
          )}
          
          {isLive && (
            <div className="flex items-center gap-1 text-red-500">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              <span className="text-[10px] font-medium">LIVE</span>
            </div>
          )}
        </div>
        
        {/* Progress bar */}
        {isLive ? (
          <div className="w-full h-1 bg-gradient-to-r from-red-600 via-red-500 to-red-600 rounded-full overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
          </div>
        ) : (
          <div className="flex items-center gap-2 w-full">
            <span className="text-[10px] text-[#b3b3b3] w-8 text-right tabular-nums">{formatTime(currentTime)}</span>
            <div className="flex-1 relative group cursor-pointer h-1" onClick={handleSeek}>
              <div className="h-full bg-[#4d4d4d] rounded-full overflow-hidden">
                <div className="h-full bg-white group-hover:bg-[#1db954] transition-colors" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>
            <span className="text-[10px] text-[#b3b3b3] w-8 tabular-nums">{formatTime(duration)}</span>
          </div>
        )}
        
        {error && <p className="text-[10px] text-red-400">{error}</p>}
      </div>
      
      {/* Volume */}
      <div className="flex items-center justify-end w-[220px] gap-2">
        <button onClick={toggleMute} className="text-[#b3b3b3] hover:text-white transition-colors">
          <VolumeIcon className="w-4 h-4" />
        </button>
        <div className="relative w-20 cursor-pointer group" onClick={handleVolumeChange}>
          <div className="h-1 bg-[#4d4d4d] rounded-full overflow-hidden">
            <div className="h-full bg-white group-hover:bg-[#1db954] transition-colors" style={{ width: `${volumePercent}%` }} />
          </div>
        </div>
      </div>
      
      <style jsx global>{`
        @keyframes shimmer { 
          0% { transform: translateX(-100%); } 
          100% { transform: translateX(100%); } 
        }
        .animate-shimmer { animation: shimmer 2s infinite; }
      `}</style>
    </div>
  )
}
