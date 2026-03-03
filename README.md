# 🎵 YouTube Music Player

A modern, Spotify-inspired YouTube music player built with Next.js 15, featuring a sleek dark interface, real-time playback, and favorites management.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat-square&logo=tailwind-css)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## ✨ Features

### 🎧 Music Playback
- **YouTube Integration** - Search and play any song from YouTube
- **Direct URL Support** - Paste YouTube URLs directly to play specific videos
- **Live Stream Support** - Listen to live streams with real-time indicator
- **Repeat Mode** - Single track repeat functionality
- **Volume Control** - Adjustable volume with mute toggle

### 💾 Library Management
- **Favorites System** - Save your favorite tracks locally
- **Persistent Storage** - Favorites and settings saved across sessions
- **Quick Access** - Switch between Search and Favorites tabs

### 🎨 User Interface
- **Spotify-Inspired Design** - Dark theme with signature green accents
- **Responsive Layout** - Works seamlessly on desktop and mobile
- **Animated Visualizations** - Equalizer animation for playing tracks
- **Progress Bar** - Seekable progress indicator with time display

### 🔧 Technical Features
- **Zustand State Management** - Lightweight and efficient state handling
- **YouTube IFrame API** - Official YouTube player integration
- **Server-Side Search** - Backend API for YouTube search
- **Type-Safe** - Full TypeScript implementation

## 🚀 Getting Started

### Prerequisites

- Node.js 18.0 or later
- npm, yarn, or bun package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/youtube-music-player.git
   cd youtube-music-player
   ```

2. **Install dependencies**
   ```bash
   bun install
   # or
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables** (if using database features)
   ```bash
   cp .env.example .env
   ```
   
   Configure your database URL in `.env`:
   ```
   DATABASE_URL="your-database-connection-string"
   ```

4. **Run the development server**
   ```bash
   bun run dev
   # or
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
├── app/
│   ├── api/
│   │   └── youtube/
│   │       └── search/
│   │           └── route.ts      # YouTube search API endpoint
│   ├── globals.css               # Global styles & Spotify theme
│   ├── layout.tsx                # Root layout with metadata
│   └── page.tsx                  # Main application page
├── components/
│   ├── player/
│   │   ├── PlayerBar.tsx         # Bottom player controls
│   │   ├── SearchBar.tsx         # Search input component
│   │   └── TrackList.tsx         # Track listing component
│   └── ui/                       # shadcn/ui components
├── hooks/
│   ├── use-mobile.ts             # Mobile detection hook
│   └── use-toast.ts              # Toast notification hook
├── lib/
│   ├── db.ts                     # Prisma database client
│   └── utils.ts                  # Utility functions
├── stores/
│   └── player-store.ts           # Zustand state management
└── prisma/
    └── schema.prisma             # Database schema
```

## 🎮 Usage

### Searching for Music

1. Enter a song name, artist, or keywords in the search bar
2. Press Enter or click the search icon
3. Results will display with thumbnails, titles, and durations

### Playing Music

- **Click on a track** to start playback
- **Click the play/pause button** in the player bar to toggle playback
- **Click on the progress bar** to seek to a specific position

### Managing Favorites

- Click the **heart icon** on any track to add/remove from favorites
- Switch to the **Favorites tab** to view your saved tracks
- Favorites are automatically saved to local storage

### Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Toggle Play/Pause | Space (when focused) |

## 🔌 API Endpoints

### Search YouTube

```
GET /api/youtube/search?q={query}
```

**Parameters:**
- `q` - Search query (song name, artist, or YouTube URL)

**Response:**
```json
{
  "results": [
    {
      "id": "videoId",
      "title": "Song Title",
      "artist": "Channel Name",
      "thumbnail": "https://...",
      "duration": "3:45",
      "durationSeconds": 225,
      "url": "https://youtube.com/watch?v=videoId"
    }
  ]
}
```

## 🎨 Theming

The app uses a Spotify-inspired dark theme with CSS custom properties:

| Color Variable | Value | Usage |
|---------------|-------|-------|
| `--background` | `#121212` | Main background |
| `--primary` | `#1db954` | Accent color (Spotify green) |
| `--card` | `#181818` | Card backgrounds |
| `--secondary` | `#282828` | Secondary elements |

Customize the theme in `app/globals.css`.

## 🛠️ Technologies Used

### Frontend
- **[Next.js 15](https://nextjs.org/)** - React framework with App Router
- **[React 18](https://react.dev/)** - UI library
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first styling
- **[shadcn/ui](https://ui.shadcn.com/)** - UI component library
- **[Zustand](https://zustand-demo.pmnd.rs/)** - State management
- **[Lucide Icons](https://lucide.dev/)** - Icon library

### Backend
- **[Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)** - Server-side endpoints
- **[Prisma](https://www.prisma.io/)** - Database ORM

### External APIs
- **[YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference)** - Video playback
- **[YouTube oEmbed](https://oembed.com/)** - Video metadata

## 📱 Screenshots

### Search View
The main search interface allows users to find any song on YouTube.

### Player Bar
The fixed bottom player provides full playback control including volume, progress, and repeat options.

### Favorites View
Access your saved tracks quickly with the favorites tab.

## 🔒 Privacy & Legal

- This app does not store any personal data
- YouTube content is played through official YouTube APIs
- Respect YouTube's Terms of Service when using this application
- This project is for educational purposes only

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Spotify](https://spotify.com/) for design inspiration
- [YouTube](https://youtube.com/) for their embeddable player API
- [shadcn](https://twitter.com/shadcn) for the amazing UI components

