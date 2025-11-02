import { Box, Typography, IconButton, Paper } from '@mui/material';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import type { Track } from './Playlist';

interface MiniPlayerProps {
    currentTrack: Track | null;
    isPlaying: boolean;
    onPlayPause: () => void;
    onPrevious: () => void;
    onNext: () => void;
    duration: number;
}

export function MiniPlayer({
                               currentTrack,
                               isPlaying,
                               onPlayPause,
                               onPrevious,
                               onNext,
                               duration,
                               currentTime
                           }: MiniPlayerProps) {
    if (!currentTrack) return null;

    function formatTime(seconds: number) {
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }


    return (
        <Paper
            elevation={0}
            sx={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                p: 2,
                borderTop: '1px solid rgba(255,255,255,0.15)',
                borderRadius: 0, // ✅ plus d’arrondi
                backdropFilter: 'blur(14px)',
                background:
                    'linear-gradient(90deg, rgba(187,134,252,0.12) 0%, rgba(0,212,255,0.1) 100%)',
                boxShadow:
                    '0 -2px 12px rgba(187,134,252,0.3), 0 -4px 25px rgba(0,212,255,0.2)',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, maxWidth: '100%', mx: 'auto' }}>
                {/* 🎵 Cover + Infos */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, minWidth: 0 }}>
                    <Box
                        sx={{
                            width: 54,
                            height: 54,
                            borderRadius: 1.5, // ✅ carré arrondi léger (8px)
                            overflow: 'hidden',
                            flexShrink: 0,
                            boxShadow: '0 0 12px rgba(187,134,252,0.6)', // ✅ glow sur cover
                        }}
                    >
                        {currentTrack.cover ? (
                            <img
                                src={currentTrack.cover}
                                alt={currentTrack.title}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    borderRadius: 6,
                                }}
                            />
                        ) : (
                            <Box
                                sx={{
                                    width: '100%',
                                    height: '100%',
                                    bgcolor: 'rgba(255,255,255,0.08)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'rgba(255,255,255,0.6)',
                                    fontSize: 22,
                                }}
                            >
                                ♪
                            </Box>
                        )}
                    </Box>

                    <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                            variant="subtitle1"
                            sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                color: '#fff',
                                fontWeight: 600,
                            }}
                        >
                            {currentTrack.title}
                        </Typography>
                        <Typography
                            variant="body2"
                            sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                color: 'rgba(255,255,255,0.7)',
                            }}
                        >
                            {currentTrack.artist}
                        </Typography>

                    </Box>
                    <Typography>{formatTime(currentTime)} / {formatTime(duration)}</Typography>

                </Box>

                {/* 🎛️ Contrôles */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <IconButton
                        onClick={onPrevious}
                        sx={{
                            color: 'rgba(255,255,255,0.8)',
                            '&:hover': { color: '#bb86fc', transform: 'scale(1.1)' },
                            transition: 'all 0.2s ease',
                        }}
                    >
                        <SkipBack size={18} />
                    </IconButton>

                    <IconButton
                        onClick={onPlayPause}
                        sx={{
                            width: 52,
                            height: 52,
                            bgcolor: '#bb86fc',
                            color: '#fff',
                            border: '2px solid rgba(255,255,255,0.3)',
                            boxShadow:
                                '0 0 14px rgba(187,134,252,0.6), inset 0 0 6px rgba(255,255,255,0.25)',
                            transition: 'all 0.25s ease',
                            '&:hover': {
                                bgcolor: '#a26bff',
                                boxShadow: '0 0 20px rgba(187,134,252,0.8)',
                                transform: 'scale(1.08)',
                            },
                        }}
                    >
                        {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                    </IconButton>

                    <IconButton
                        onClick={onNext}
                        sx={{
                            color: 'rgba(255,255,255,0.8)',
                            '&:hover': { color: '#00d4ff', transform: 'scale(1.1)' },
                            transition: 'all 0.2s ease',
                        }}
                    >
                        <SkipForward size={18} />
                    </IconButton>
                </Box>
            </Box>
        </Paper>
    );
}
