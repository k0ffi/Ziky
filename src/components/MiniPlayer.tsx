import { Box, Typography, IconButton, Paper } from '@mui/material';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import type {Track} from './Playlist';

interface MiniPlayerProps {
    currentTrack: Track | null;
    isPlaying: boolean;
    onPlayPause: () => void;
    onPrevious: () => void;
    onNext: () => void;
}

export function MiniPlayer({
                               currentTrack,
                               isPlaying,
                               onPlayPause,
                               onPrevious,
                               onNext,
                           }: MiniPlayerProps) {
    if (!currentTrack) {
        return null;
    }

    return (
        <Paper
            elevation={3}
            sx={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                borderTop: 1,
                borderColor: 'divider',
                p: 2,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, maxWidth: '100%', mx: 'auto' }}>
                {/* Track info */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, minWidth: 0 }}>
                    <Box
                        sx={{
                            width: 48,
                            height: 48,
                            bgcolor: 'background.default',
                            borderRadius: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}
                    >
                        {currentTrack.cover ? (
                            <img
                                src={currentTrack.cover}
                                alt={currentTrack.title}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 4 }}
                            />
                        ) : (
                            <Typography variant="body2" color="text.secondary">♪</Typography>
                        )}
                    </Box>

                    <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                            variant="body1"
                            sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {currentTrack.title}
                        </Typography>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {currentTrack.artist}
                        </Typography>
                    </Box>
                </Box>

                {/* Controls */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton
                        onClick={onPrevious}
                        size="small"
                        sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                    >
                        <SkipBack size={16} />
                    </IconButton>

                    <IconButton
                        onClick={onPlayPause}
                        size="small"
                        sx={{ width: 40, height: 40 }}
                    >
                        {isPlaying ? (
                            <Pause size={18} />
                        ) : (
                            <Play size={18} style={{ marginLeft: 2 }} />
                        )}
                    </IconButton>

                    <IconButton
                        onClick={onNext}
                        size="small"
                        sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                    >
                        <SkipForward size={16} />
                    </IconButton>
                </Box>
            </Box>
        </Paper>
    );
}
