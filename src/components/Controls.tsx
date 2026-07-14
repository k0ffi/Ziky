import { Box, IconButton } from '@mui/material';
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat } from 'lucide-react';

interface ControlsProps {
    isPlaying: boolean;
    onPlayPause: () => void;
    onPrevious: () => void;
    onNext: () => void;
    onShuffle: () => void;
    onRepeat: () => void;
    shuffleActive: boolean;
    repeatActive: boolean;
}

export function Controls({
                             isPlaying,
                             onPlayPause,
                             onPrevious,
                             onNext,
                             onShuffle,
                             onRepeat,
                             shuffleActive,
                             repeatActive,
                         }: ControlsProps) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                mt: -2,
                color: '#fff',
            }}
        >
            {/* 🎛 Secondary controls */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: 3,
                    px: 2,
                    py: 0.5,
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 0 10px rgba(187,134,252,0.2)',
                }}
            >
                <IconButton
                    onClick={onShuffle}
                    sx={{
                        color: shuffleActive ? '#bb86fc' : 'rgba(255,255,255,0.6)',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            color: '#bb86fc',
                            transform: 'scale(1.1)',
                            textShadow: '0 0 8px rgba(187,134,252,0.8)',
                        },
                    }}
                    size="small"
                >
                    <Shuffle size={18} />
                </IconButton>

                <IconButton
                    onClick={onRepeat}
                    sx={{
                        color: repeatActive ? '#00d4ff' : 'rgba(255,255,255,0.6)',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            color: '#00d4ff',
                            transform: 'scale(1.1)',
                            textShadow: '0 0 8px rgba(0,212,255,0.8)',
                        },
                    }}
                    size="small"
                >
                    <Repeat size={18} />
                </IconButton>
            </Box>

            {/* ▶️ Main controls */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 3,
                    justifyContent: 'center',
                }}
            >
                <IconButton
                    onClick={onPrevious}
                    sx={{
                        color: 'rgba(255,255,255,0.8)',
                        transition: 'all 0.2s ease',
                        '&:hover': { color: '#bb86fc', transform: 'scale(1.1)' },
                    }}
                    size="large"
                >
                    <SkipBack size={26} />
                </IconButton>

                <IconButton
                    onClick={onPlayPause}
                    sx={{
                        width: 68,
                        height: 68,
                        borderRadius: '50%',
                        bgcolor: '#bb86fc',
                        color: '#fff',
                        border: '2px solid rgba(255,255,255,0.3)',
                        boxShadow:
                            '0 0 20px rgba(187,134,252,0.6), inset 0 0 10px rgba(255,255,255,0.3)',
                        transition: 'all 0.25s ease',
                        '&:hover': {
                            bgcolor: '#a26bff',
                            boxShadow: '0 0 30px rgba(187,134,252,0.8)',
                            transform: 'scale(1.08)',
                        },
                    }}
                >
                    {isPlaying ? <Pause size={28} /> : <Play size={28} />}
                </IconButton>

                <IconButton
                    onClick={onNext}
                    sx={{
                        color: 'rgba(255,255,255,0.8)',
                        transition: 'all 0.2s ease',
                        '&:hover': { color: '#00d4ff', transform: 'scale(1.1)' },
                    }}
                    size="large"
                >
                    <SkipForward size={26} />
                </IconButton>
            </Box>
        </Box>
    );
}
