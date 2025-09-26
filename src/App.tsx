import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { PlayerPage } from './components/PlayerPage';
import { DownloadsPage } from './components/DownloadsPage';
import { LibraryPage } from './components/LibraryPage';
import { MiniPlayer } from './components/MiniPlayer';
import type { Track } from './components/Playlist';
import type { DownloadItem } from './components/DownloadList';
import { sendLink } from "./api/youtubeClient";

// Mock data for demonstration
const mockTracks: Track[] = [
    {
        id: '1',
        title: 'Sunset Dreams',
        artist: 'Ambient Collective',
        duration: '3:45',
    },
    {
        id: '2',
        title: 'Digital Horizons',
        artist: 'Synth Wave',
        duration: '4:12',
    },
    {
        id: '3',
        title: 'Mountain Echo',
        artist: 'Nature Sounds',
        duration: '5:23',
    },
    {
        id: '4',
        title: 'Urban Nights',
        artist: 'City Beats',
        duration: '3:58',
    },
];

export default function App() {
    const [activeTab, setActiveTab] = useState('player');
    const [currentTrack, setCurrentTrack] = useState<Track | null>(mockTracks[0]);
    const [isPlaying, setIsPlaying] = useState(false);
    const [shuffleActive, setShuffleActive] = useState(false);
    const [repeatActive, setRepeatActive] = useState(false);
    const [playlist] = useState<Track[]>(mockTracks);
    const [library] = useState<Track[]>(mockTracks);
    const [downloads, setDownloads] = useState<DownloadItem[]>([]);

    const handlePlayPause = () => {
        setIsPlaying(!isPlaying);
    };

    const handleTrackSelect = (track: Track) => {
        setCurrentTrack(track);
        setIsPlaying(true);
    };

    const handlePrevious = () => {
        if (!currentTrack) return;
        const currentIndex = playlist.findIndex(track => track.id === currentTrack.id);
        const previousIndex = currentIndex > 0 ? currentIndex - 1 : playlist.length - 1;
        setCurrentTrack(playlist[previousIndex]);
    };

    const handleNext = () => {
        if (!currentTrack) return;
        const currentIndex = playlist.findIndex(track => track.id === currentTrack.id);
        const nextIndex = currentIndex < playlist.length - 1 ? currentIndex + 1 : 0;
        setCurrentTrack(playlist[nextIndex]);
    };

    const handleShuffle = () => {
        setShuffleActive(!shuffleActive);
    };

    const handleRepeat = () => {
        setRepeatActive(!repeatActive);
    };

    const handleAddDownload = (url: string) => {
        const newDownload: DownloadItem = {
            id: Date.now().toString(),
            url,
            title: `Track from ${new URL(url).hostname}`,
            status: 'pending',
            progress: 0, // 👈 ajouté pour cohérence
        };
        setDownloads([...downloads, newDownload]);
    };

    const handleRemoveDownload = (id: string) => {
        setDownloads(downloads.filter(item => item.id !== id));
    };

    function toSafeInt32(n: number | string): number {
        const num = typeof n === "string" ? parseInt(n, 10) : n;
        // clamp dans la plage int32
        const INT32_MAX = 2147483647;
        const INT32_MIN = -2147483648;
        if (num > INT32_MAX) return num % INT32_MAX;
        if (num < INT32_MIN) return INT32_MIN;
        return num;
    }

    const handleConfirmDownloads = async () => {
        for (const item of downloads) {
            if (item.status !== "pending") continue;

            // Marquer comme "downloading"
            setDownloads(prev =>
                prev.map(d =>
                    d.id === item.id
                        ? { ...d, status: "downloading" as const, progress: 0 }
                        : d
                )
            );

            try {
                // 👇 Appel gRPC-Web
                const res = await sendLink(item.url, toSafeInt32(item.id));
                console.log("✅ Backend response:", res);

                // Mettre l’item en "completed"
                setDownloads(prev =>
                    prev.map(d =>
                        d.id === item.id
                            ? { ...d, status: "completed" as const, progress: 100 }
                            : d
                    )
                );
            } catch (err) {
                console.error("❌ Erreur backend:", err);
                // Mettre en "failed"
                setDownloads(prev =>
                    prev.map(d =>
                        d.id === item.id
                            ? { ...d, status: "failed" as const, progress: 0 }
                            : d
                    )
                );
            }
        }
    };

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
        <div className="h-screen flex bg-background text-foreground">
            {/* Sidebar */}
            <div className="hidden md:block flex-shrink-0">
                <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
            </div>

            {/* Mobile navigation */}
            <div className="md:hidden fixed top-0 left-0 right-0 bg-background border-b border-border z-10">
                <div className="flex">
                    {['player', 'downloads', 'library'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 py-3 px-4 text-sm capitalize ${
                                activeTab === tab
                                    ? 'text-primary border-b-2 border-primary'
                                    : 'text-muted-foreground'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main content */}
            <div className="flex-1 flex flex-col">
                <main className="flex-1 p-6 pt-20 md:pt-6 pb-24 overflow-auto">
                    {renderContent()}
                </main>
            </div>

            {/* Mini Player */}
            <MiniPlayer
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onPlayPause={handlePlayPause}
                onPrevious={handlePrevious}
                onNext={handleNext}
            />
        </div>
    );
}
