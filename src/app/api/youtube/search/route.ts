import { NextRequest, NextResponse } from 'next/server'

interface YouTubeSearchResult {
  id: string
  title: string
  artist: string
  thumbnail: string
  duration: string
  durationSeconds: number
  url: string
}

// Extract video ID from YouTube URL
function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ]
  
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

// Parse duration string (PT4M13S) to seconds
function parseDuration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return 0
  const hours = parseInt(match[1] || '0')
  const minutes = parseInt(match[2] || '0')
  const seconds = parseInt(match[3] || '0')
  return hours * 3600 + minutes * 60 + seconds
}

// Format seconds to mm:ss
function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('q')
  
  if (!query) {
    return NextResponse.json({ error: 'Query is required' }, { status: 400 })
  }
  
  try {
    // Check if it's a YouTube URL or video ID
    const videoId = extractVideoId(query)
    
    if (videoId) {
      // Get video info using YouTube oEmbed + additional info
      const videoInfo = await getVideoInfo(videoId)
      if (videoInfo) {
        return NextResponse.json({ results: [videoInfo] })
      }
    }
    
    // Search YouTube using the web search approach
    const results = await searchYouTube(query)
    return NextResponse.json({ results })
    
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json({ error: 'Failed to search' }, { status: 500 })
  }
}

async function getVideoInfo(videoId: string): Promise<YouTubeSearchResult | null> {
  try {
    // Use YouTube's oEmbed API for basic info
    const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
    const response = await fetch(oembedUrl)
    
    if (!response.ok) return null
    
    const data = await response.json()
    
    return {
      id: videoId,
      title: data.title,
      artist: data.author_name,
      thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      duration: '0:00',
      durationSeconds: 0,
      url: `https://www.youtube.com/watch?v=${videoId}`
    }
  } catch {
    return null
  }
}

async function searchYouTube(query: string): Promise<YouTubeSearchResult[]> {
  // Use a web search to find YouTube videos
  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
  
  const response = await fetch(searchUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
  })
  
  const html = await response.text()
  
  // Extract video data from YouTube's initial data
  const results: YouTubeSearchResult[] = []
  
  // Try to extract ytInitialData
  const dataMatch = html.match(/var ytInitialData = ({.+?});/)
  
  if (dataMatch) {
    try {
      const data = JSON.parse(dataMatch[1])
      const contents = data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents || []
      
      for (const item of contents) {
        if (item.videoRenderer) {
          const video = item.videoRenderer
          const videoId = video.videoId
          const title = video.title?.runs?.[0]?.text || 'Unknown'
          const artist = video.ownerText?.runs?.[0]?.text || 'Unknown'
          const durationText = video.lengthText?.simpleText || '0:00'
          const thumbnail = video.thumbnail?.thumbnails?.[0]?.url || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
          
          // Parse duration
          const durationParts = durationText.split(':').map(Number)
          let durationSeconds = 0
          if (durationParts.length === 2) {
            durationSeconds = durationParts[0] * 60 + durationParts[1]
          } else if (durationParts.length === 3) {
            durationSeconds = durationParts[0] * 3600 + durationParts[1] * 60 + durationParts[2]
          }
          
          results.push({
            id: videoId,
            title,
            artist,
            thumbnail,
            duration: durationText,
            durationSeconds,
            url: `https://www.youtube.com/watch?v=${videoId}`
          })
          
          if (results.length >= 20) break
        }
      }
    } catch (e) {
      console.error('Failed to parse YouTube data:', e)
    }
  }
  
  // Fallback: Extract video IDs using regex if JSON parsing failed
  if (results.length === 0) {
    const videoIdPattern = /"videoId":"([a-zA-Z0-9_-]{11})"/g
    const titlePattern = /"title":{"runs":\[{"text":"([^"]+)"}\]}/g
    const ids = new Set<string>()
    let match
    
    while ((match = videoIdPattern.exec(html)) !== null) {
      ids.add(match[1])
    }
    
    for (const id of Array.from(ids).slice(0, 20)) {
      results.push({
        id,
        title: 'YouTube Video',
        artist: 'YouTube',
        thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
        duration: '0:00',
        durationSeconds: 0,
        url: `https://www.youtube.com/watch?v=${id}`
      })
    }
  }
  
  return results
}
