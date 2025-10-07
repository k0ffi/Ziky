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
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            {/* Secondary controls */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <IconButton
                    onClick={onShuffle}
                    sx={{
                        color: shuffleActive ? 'primary.main' : 'text.secondary',
                    }}
                    size="small"
                >
                    <Shuffle size={16} />
                </IconButton>
                <IconButton
                    onClick={onRepeat}
                    sx={{
                        color: repeatActive ? 'primary.main' : 'text.secondary',
                    }}
                    size="small"
                >
                    <Repeat size={16} />
                </IconButton>
            </Box>

            {/* Main controls */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <IconButton
                    onClick={onPrevious}
                    sx={{ color: 'text.primary' }}
                    size="large"
                >
                    <SkipBack size={24} />
                </IconButton>

                <IconButton
                    onClick={onPlayPause}
                    sx={{
                        width: 56,
                        height: 56,
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        '&:hover': {
                            bgcolor: 'primary.dark',
                        },
                    }}
                >
                    {isPlaying ? (
                        <Pause size={24} />
                    ) : (
                        <Play size={24} style={{ marginLeft: 2 }} />
                    )}
                </IconButton>

                <IconButton
                    onClick={onNext}
                    sx={{ color: 'text.primary' }}
                    size="large"
                >
                    <SkipForward size={24} />
                </IconButton>
            </Box>
        </Box>
    );
}
