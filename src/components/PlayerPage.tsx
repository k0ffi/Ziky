import { Box, TextField, InputAdornment } from "@mui/material";
import { Cover } from './Cover';
import { Controls } from './Controls';
import { Playlist, type Track } from './Playlist';
import SearchIcon from "@mui/icons-material/Search";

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
                <TextField
                    placeholder="Direct Streaming..."
                    fullWidth
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ color: "rgba(150,120,255,0.9)" }} /> {/* Violet-bleu */}
                            </InputAdornment>
                        ),
                        sx: {
                            color: "white",
                            fontSize: "0.9rem",
                            height: "44px",
                            paddingLeft: "4px",
                        },
                    }}
                    sx={{
                        maxWidth: 420,
                        background: "rgba(0,0,0,0.20)",
                        backdropFilter: "blur(8px)",
                        borderRadius: "10px",
                        border: "1px solid rgba(150,120,255,0.8)",
                        "& input": { color: "white", paddingLeft: "2px" },
                        "& .MuiInputBase-root": { color: "white" },
                        "&:hover": {
                            borderColor: "rgba(180,150,255,1)",
                        },
                        "& .MuiOutlinedInput-notchedOutline": {
                            border: "none",
                        },
                        "&:focus-within": {
                            boxShadow: "0 0 6px rgba(150,120,255,0.6)", /* glow léger au focus */
                        }
                    }}
                />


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
