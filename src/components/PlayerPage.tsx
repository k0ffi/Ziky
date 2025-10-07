import { Box } from '@mui/material';
import { Cover } from './Cover';
import { Controls } from './Controls';
import { Playlist, type Track } from './Playlist';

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
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: { xs: 'column', lg: 'row' },
                gap: 4,
                height: '100%',
            }}
        >
            {/* Left section - Cover and Controls */}
            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                }}
            >
                <Cover
                    key={currentTrack?.id || 'no-track'}
                    image={currentTrack?.cover}
                    title={currentTrack?.title || 'No track selected'}
                    artist={currentTrack?.artist || 'Unknown artist'}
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
            </Box>

            {/* Right section - Playlist */}
            <Box sx={{ width: { xs: '100%', lg: 384 }, flexShrink: 0 }}>
                <Playlist
                    tracks={playlist}
                    currentTrack={currentTrack}
                    isPlaying={isPlaying}
                    onTrackSelect={onTrackSelect}
                />
            </Box>
        </Box>
    );
}
