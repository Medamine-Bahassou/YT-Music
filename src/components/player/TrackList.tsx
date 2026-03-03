'use client'

import { usePlayerStore, Track } from '@/stores/player-store'
import { Play, Pause, Heart, Radio } from 'lucide-react'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import { useState } from 'react'

interface TrackListProps {
  tracks: Track[]
}

function formatDuration(seconds: number): string {
  if (seconds === 0 || seconds > 86400) return 'LIVE'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

function isLiveStream(seconds: number): boolean {
  return seconds === 0 || seconds > 86400
}

export function TrackList({ tracks }: TrackListProps) {
  const { 
    playTrack, 
    currentTrack, 
    isPlaying, 
    togglePlay,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
  } = usePlayerStore()
  
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  
  const handleClick = (track: Track) => {
    if (currentTrack?.id === track.id) {
      togglePlay()
    } else {
      playTrack(track)
    }
  }
  
  const handleFavoriteClick = (e: React.MouseEvent, track: Track) => {
    e.stopPropagation()
    if (isFavorite(track.id)) {
      removeFromFavorites(track.id)
    } else {
      addToFavorites(track)
    }
  }
  
  if (tracks.length === 0) return null
  
  return (
    <div className="w-full">
      {/* Table header */}
      <div className="grid grid-cols-[12px_1fr_100px_50px_28px] gap-2 px-3 py-1.5 text-[#b3b3b3] text-[10px] border-b border-[#282828]">
        <div>#</div>
        <div>TITLE</div>
        <div>CHANNEL</div>
        <div className="text-right">TIME</div>
        <div></div>
      </div>
      
      {/* Track rows */}
      {tracks.map((track, index) => {
        const isCurrentTrack = currentTrack?.id === track.id
        const isHovered = hoveredId === track.id
        const isTrackFavorite = isFavorite(track.id)
        const isLive = isLiveStream(track.durationSeconds)
        
        return (
          <div
            key={track.id}
            className={cn(
              "grid grid-cols-[12px_1fr_100px_50px_28px] gap-2 px-3 py-1.5 rounded items-center transition-colors cursor-pointer",
              "hover:bg-[#ffffff1a]",
              isCurrentTrack && "bg-[#ffffff0d]"
            )}
            onClick={() => handleClick(track)}
            onMouseEnter={() => setHoveredId(track.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            {/* Number / Play */}
            <div className="relative w-3 h-3 flex items-center justify-center">
              <span className={cn(
                "text-[10px] group-hover:hidden",
                isCurrentTrack ? "text-[#1db954]" : "text-[#b3b3b3]"
              )}>
                {isCurrentTrack && isPlaying ? (
                  <div className="flex items-end gap-px h-3">
                    <div className="w-px bg-[#1db954] animate-equalizer-1" />
                    <div className="w-px bg-[#1db954] animate-equalizer-2" />
                    <div className="w-px bg-[#1db954] animate-equalizer-3" />
                  </div>
                ) : (
                  index + 1
                )}
              </span>
              <div className="hidden group-hover:block absolute -left-1">
                {isCurrentTrack && isPlaying ? (
                  <Pause className="w-3 h-3 text-white fill-current" />
                ) : (
                  <Play className="w-3 h-3 text-white fill-current ml-px" />
                )}
              </div>
            </div>
            
            {/* Track info */}
            <div className="flex items-center gap-2 min-w-0">
              <div className="relative w-8 h-8 flex-shrink-0 rounded overflow-hidden">
                <Image
                  src={track.thumbnail}
                  alt={track.title}
                  fill
                  className="object-cover"
                  unoptimized
                />
                {isLive && (
                  <div className="absolute top-0 left-0 bg-red-600 text-white text-[6px] font-bold px-0.5 rounded-br flex items-center gap-px">
                    <Radio className="w-1.5 h-1.5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className={cn(
                  "text-[11px] font-medium truncate",
                  isCurrentTrack ? "text-[#1db954]" : "text-white"
                )}>
                  {track.title}
                </p>
              </div>
            </div>
            
            {/* Channel */}
            <div className="text-[10px] text-[#b3b3b3] truncate hover:text-white cursor-pointer">
              {track.artist}
            </div>
            
            {/* Duration */}
            <div className="flex items-center justify-end">
              {isLive ? (
                <span className="text-[10px] font-medium text-red-500 flex items-center gap-0.5">
                  <Radio className="w-2 h-2 animate-pulse" />
                  LIVE
                </span>
              ) : (
                <span className="text-[10px] text-[#b3b3b3]">
                  {formatDuration(track.durationSeconds)}
                </span>
              )}
            </div>
            
            {/* Favorite */}
            <button
              onClick={(e) => handleFavoriteClick(e, track)}
              className={cn(
                "p-0.5 transition-all",
                isTrackFavorite 
                  ? "text-[#1db954] opacity-100" 
                  : isHovered 
                    ? "text-[#b3b3b3] hover:text-white opacity-100" 
                    : "opacity-0"
              )}
            >
              <Heart className={cn("w-3 h-3", isTrackFavorite && "fill-current")} />
            </button>
          </div>
        )
      })}
      
      <style jsx global>{`
        @keyframes equalizer-1 { 0%, 100% { height: 3px; } 50% { height: 8px; } }
        @keyframes equalizer-2 { 0%, 100% { height: 5px; } 50% { height: 3px; } }
        @keyframes equalizer-3 { 0%, 100% { height: 4px; } 50% { height: 10px; } }
        .animate-equalizer-1 { animation: equalizer-1 0.5s ease-in-out infinite; }
        .animate-equalizer-2 { animation: equalizer-2 0.5s ease-in-out infinite 0.1s; }
        .animate-equalizer-3 { animation: equalizer-3 0.5s ease-in-out infinite 0.2s; }
      `}</style>
    </div>
  )
}
