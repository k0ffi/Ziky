import { useEffect, useRef } from "react";
import { Cover } from "./Cover";
import { Controls } from "./Controls";
import { Playlist, type Track } from "./Playlist";

interface PlayerPageProps {
    currentTrack: Track | null;
    playlist: Track[];
    isPlaying: boolean;
    shuffleActive: boolean;
    repeatActive: boolean;
    onPlayPause: () => void;
    onPrevious: () => void;
    onNext: () => void;
    onShuffle: () => void;
    onRepeat: () => void;
    onTrackSelect: (track: Track) => void;
}

export function PlayerPage({
                               currentTrack,
                               playlist,
                               isPlaying,
                               shuffleActive,
                               repeatActive,
                               onPlayPause,
                               onPrevious,
                               onNext,
                               onShuffle,
                               onRepeat,
                               onTrackSelect,
                           }: PlayerPageProps) {
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // ▶️ / ⏸️ contrôle lecture automatique
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.play().catch((err) => console.warn("Playback failed:", err));
        } else {
            audio.pause();
        }
    }, [isPlaying, currentTrack]);

    return (
        <div className="flex flex-col lg:flex-row gap-8 h-full">
            {/* Audio caché — joue juste le son */}
            {currentTrack?.src && (
                <audio
                    ref={audioRef}
                    src={currentTrack.src}
                    onEnded={onNext}
                    preload="metadata"
                />
            )}

            {/* Left section - Cover and Controls */}
            <div className="flex-1 flex flex-col items-center justify-center space-y-8">
                <Cover
                    image={currentTrack?.cover}
                    title={currentTrack?.title || "No track selected"}
                    artist={currentTrack?.artist || "Unknown artist"}
                />

                <Controls
                    isPlaying={isPlaying}
                    onPlayPause={onPlayPause}
                    onPrevious={onPrevious}
                    onNext={onNext}
                    onShuffle={onShuffle}
                    onRepeat={onRepeat}
                    shuffleActive={shuffleActive}
                    repeatActive={repeatActive}
                />
            </div>

            {/* Right section - Playlist */}
            <div className="w-full lg:w-96 flex-shrink-0">
                <Playlist
                    tracks={playlist}
                    currentTrack={currentTrack}
                    isPlaying={isPlaying}
                    onTrackSelect={onTrackSelect}
                />
            </div>
        </div>
    );
}
