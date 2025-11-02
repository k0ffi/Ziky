import { useState, useEffect, useRef, useMemo } from 'react';
import { ThemeProvider, CssBaseline, Box, Tabs, Tab, IconButton } from '@mui/material';
import { Brightness4, Brightness7 } from '@mui/icons-material';
import { createAppTheme } from './theme/theme';
import { Sidebar } from './components/Sidebar';
import { PlayerPage } from './components/PlayerPage';
import { DownloadsPage } from './components/DownloadsPage';
import { LibraryPage } from './components/LibraryPage';
import { MiniPlayer } from './components/MiniPlayer';
import { ProgressBar } from './components/ProgressBar';
import type { Track } from './components/Playlist';
import type { DownloadItem } from './components/DownloadList';
import { sendLink } from './api/youtubeClient';

// ✅ Mock data (avec cover et src)
const mockTracks: Track[] = [
    {
        id: '1',
        title: 'Sunset Dreams',
        artist: 'Ambient Collective',
        duration: '3:45',
        cover: 'http://localhost:9000/cover/8bb56d1f-a23b-4651-96be-1bfd49b0d35a',
        src: 'http://localhost:8092/audio/7c6b854d-31c4-4818-8516-5eac8d5de329',
    },
    {
        id: '2',
        title: 'Digital Horizons',
        artist: 'Synth Wave',
        duration: '4:12',
        cover: 'http://localhost:9000/cover/23ddb6e8-b129-477f-ae4b-87333519beac-23ddb6e8-b129-477f-ae4b-87333519beac.jpg',
        src: 'http://localhost:8092/audio/7dd39ace-a92d-4bea-a46a-236414988bf2-7dd39ace-a92d-4bea-a46a-236414988bf2.mp3',
    },
    {
        id: '3',
        title: 'Mountain Echo',
        artist: 'Nature Sounds',
        duration: '5:23',
        cover: 'http://localhost:9000/cover/placeholder3',
        src: 'http://localhost:8080/audio/placeholder3',
    },
];

export default function App() {
    const [darkMode, setDarkMode] = useState(true);
    const [activeTab, setActiveTab] = useState('player');
    const [currentTrack, setCurrentTrack] = useState<Track | null>(mockTracks[0]);
    const [isPlaying, setIsPlaying] = useState(false);
    const [shuffleActive, setShuffleActive] = useState(false);
    const [repeatActive, setRepeatActive] = useState(false);
    const [playlist] = useState<Track[]>(mockTracks);
    const [library] = useState<Track[]>(mockTracks);
    const [downloads, setDownloads] = useState<DownloadItem[]>([]);

    // 🎧 Audio
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    // 🎨 Theme
    const theme = useMemo(() => createAppTheme(darkMode ? 'dark' : 'light'), [darkMode]);

    // 🔁 Gestion du player
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        if (isPlaying) audio.play().catch(() => {});
        else audio.pause();
    }, [isPlaying, currentTrack]);

    const handlePlayPause = () => setIsPlaying(!isPlaying);

    const handlePrevious = () => {
        if (!currentTrack) return;
        const idx = playlist.findIndex(t => t.id === currentTrack.id);
        const prev = idx > 0 ? idx - 1 : playlist.length - 1;
        setCurrentTrack(playlist[prev]);
    };

    const handleNext = () => {
        if (!currentTrack) return;
        const idx = playlist.findIndex(t => t.id === currentTrack.id);
        const next = idx < playlist.length - 1 ? idx + 1 : 0;
        setCurrentTrack(playlist[next]);
    };

    const handleTrackSelect = (track: Track) => {
        setCurrentTrack(track);
        setIsPlaying(true);
    };

    const handleShuffle = () => setShuffleActive(!shuffleActive);
    const handleRepeat = () => setRepeatActive(!repeatActive);
    const toggleDarkMode = () => setDarkMode(!darkMode);

    // 🕐 Audio time updates
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateTime = () => {
            setCurrentTime(audio.currentTime);
            setDuration(audio.duration || 0);
        };

        audio.addEventListener('timeupdate', updateTime);
        audio.addEventListener('loadedmetadata', updateTime);
        return () => {
            audio.removeEventListener('timeupdate', updateTime);
            audio.removeEventListener('loadedmetadata', updateTime);
        };
    }, [currentTrack]);

    const handleSeek = (time: number) => {
        const audio = audioRef.current;
        if (audio) audio.currentTime = time;
        setCurrentTime(time);
    };

    // Téléchargement
    const handleAddDownload = (url: string) => {
        const newDownload: DownloadItem = {
            id: Date.now().toString(),
            url,
            title: `Track from ${new URL(url).hostname}`,
            status: 'pending',
            progress: 0,
        };
        setDownloads(prev => [...prev, newDownload]);
    };

    const handleRemoveDownload = (id: string) =>
        setDownloads(prev => prev.filter(d => d.id !== id));

    const handleConfirmDownloads = async () => {
        for (const item of downloads) {
            if (item.status !== 'pending') continue;
            setDownloads(prev =>
                prev.map(d =>
                    d.id === item.id ? { ...d, status: 'downloading', progress: 0 } : d
                )
            );
            try {
                const res = await sendLink(item.url, parseInt(item.id));
                console.log('✅ Download started:', res);
                setDownloads(prev =>
                    prev.map(d =>
                        d.id === item.id ? { ...d, status: 'completed', progress: 100 } : d
                    )
                );
            } catch (err) {
                console.error('❌ Error downloading:', err);
                setDownloads(prev =>
                    prev.map(d =>
                        d.id === item.id ? { ...d, status: 'failed', progress: 0 } : d
                    )
                );
            }
        }
    };

    // 🧭 Tabs
    const renderContent = () => {
        switch (activeTab) {
            case 'player':
                return (
                    <PlayerPage
                        currentTrack={currentTrack}
                        playlist={playlist}
                        isPlaying={isPlaying}
                        shuffleActive={shuffleActive}
                        repeatActive={repeatActive}
                        onPlayPause={handlePlayPause}
                        onPrevious={handlePrevious}
                        onNext={handleNext}
                        onShuffle={handleShuffle}
                        onRepeat={handleRepeat}
                        onTrackSelect={handleTrackSelect}
                    />
                );
            case 'downloads':
                return (
                    <DownloadsPage
                        downloads={downloads}
                        onAddDownload={handleAddDownload}
                        onRemoveDownload={handleRemoveDownload}
                        onConfirmDownloads={handleConfirmDownloads}
                    />
                );
            case 'library':
                return (
                    <LibraryPage
                        tracks={library}
                        currentTrack={currentTrack}
                        onTrackSelect={handleTrackSelect}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />

            {/* ✅ Fond vidéo responsive */}
            <Box
                sx={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: -1,
                    overflow: 'hidden',
                    pointerEvents: 'none',
                }}
            >
                {/* Desktop */}
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: window.innerWidth >= 900 ? 'block' : 'none',
                    }}
                >
                    <source src="/videos/Background3.mp4" type="video/mp4" />
                </video>

                {/* Mobile */}
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: window.innerWidth < 900 ? 'block' : 'none',
                    }}
                >
                    <source src="/videos/Background3.mp4" type="video/mp4" />
                </video>
            </Box>


            {/* 🔊 élément audio global */}
            <audio
                ref={audioRef}
                src={currentTrack?.src}
                onEnded={handleNext}
                preload="metadata"
            />

            <Box sx={{ height: '100vh', display: 'flex' }}>
                {/* Sidebar */}
                <Box sx={{ display: { xs: 'none', md: 'block' }, flexShrink: 0 }}>
                    <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
                </Box>

                {/* Tabs mobile */}
                <Box
                    sx={{
                        display: { xs: 'block', md: 'none' },
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        zIndex: 1100,

                        /* ✅ Full transparent pour mobile */
                        bgcolor: 'transparent !important',
                        background: 'transparent !important',
                        border: 'none !important',
                        boxShadow: 'none !important',

                        /* ✅ supprimer ligne MUI résiduelle */
                        borderBottom: 'none !important',
                    }}
                >

                <Tabs
                        value={activeTab}
                        onChange={(_, val) => setActiveTab(val)}
                        variant="fullWidth"
                    >
                        <Tab label="Player" value="player" />
                        <Tab label="Downloads" value="downloads" />
                        <Tab label="Library" value="library" />
                    </Tabs>
                </Box>

                {/* Toggle dark mode */}
                <IconButton
                    onClick={toggleDarkMode}
                    sx={{
                        position: 'fixed',
                        top: { xs: 60, md: 16 },
                        right: 16,
                        zIndex: 1200,
                        bgcolor: 'background.paper',
                        boxShadow: 2,
                    }}
                >
                    {darkMode ? <Brightness7 /> : <Brightness4 />}
                </IconButton>

                {/* Main */}
                {/* ✅ Conteneur principal avec voile sombre + blur */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Box
                        sx={{
                            flex: 1,
                            p: 3,
                            pt: { xs: 10, md: 3 },
                            pb: 20,
                            overflowY: 'auto',

                            /* ✅ Plus AUCUN background ni blur */
                            backgroundColor: 'transparent !important',
                            backdropFilter: 'none !important',
                            WebkitBackdropFilter: 'none !important',
                            border: 'none !important',
                            boxShadow: 'none !important',

                            /* ✅ Supprime traits fantômes */
                            outline: 'none !important',
                        }}
                    >
                        {renderContent()}
                    </Box>
                </Box>



                {/* Barre de progression */}
                <ProgressBar
                    currentTime={currentTime}
                    duration={duration}
                    isPlaying={isPlaying}
                    onSeek={handleSeek}
                />

                {/* Mini player */}
                <MiniPlayer
                    currentTrack={currentTrack}
                    isPlaying={isPlaying}
                    onPlayPause={handlePlayPause}
                    onPrevious={handlePrevious}
                    onNext={handleNext}
                    duration={duration}
                    currentTime={currentTime}
                />
            </Box>
        </ThemeProvider>
    );
}
