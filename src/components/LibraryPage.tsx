import { Box, Typography, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { Play, Music } from 'lucide-react';
import type {Track} from './Playlist';

interface LibraryPageProps {
    tracks: Track[];
    currentTrack: Track | null;
    onTrackSelect: (track: Track) => void;
}

export function LibraryPage({ tracks, currentTrack, onTrackSelect }: LibraryPageProps) {
    if (tracks.length === 0) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    textAlign: 'center',
                }}
            >
                <Music size={64} style={{ color: 'var(--mui-palette-text-secondary)', marginBottom: 16 }} />
                <Typography variant="h3" color="text.secondary" sx={{ mb: 1 }}>
                    Your library is empty
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Download some tracks to see them here
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
                <Typography variant="h2" sx={{ mb: 0.5 }}>
                    Library
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {tracks.length} track{tracks.length !== 1 ? 's' : ''}
                </Typography>
            </Box>

            <Box sx={{ maxHeight: 'calc(100vh - 12rem)', overflowY: 'auto' }}>
                <List sx={{ p: 0 }}>
                    {tracks.map((track, index) => {
                        const isCurrentTrack = currentTrack?.id === track.id;

                        return (
                            <ListItem key={track.id} disablePadding sx={{ mb: 0.5 }}>
                                <ListItemButton
                                    onClick={() => onTrackSelect(track)}
                                    selected={isCurrentTrack}
                                    sx={{
                                        borderRadius: 2,
                                        '&.Mui-selected': {
                                            bgcolor: 'action.selected',
                                            '&:hover': {
                                                bgcolor: 'action.selected',
                                            },
                                        },
                                        '& .track-number': {
                                            display: 'block',
                                        },
                                        '& .track-play-icon': {
                                            display: 'none',
                                        },
                                        '&:hover': {
                                            '& .track-number': {
                                                display: 'none',
                                            },
                                            '& .track-play-icon': {
                                                display: 'block',
                                            },
                                        },
                                    }}
                                >
                                    {/* Track number / Play icon */}
                                    <ListItemIcon sx={{ minWidth: 32, textAlign: 'center' }}>
                                        <Typography
                                            variant="body2"
                                            color={isCurrentTrack ? 'primary' : 'text.secondary'}
                                            className="track-number"
                                        >
                                            {index + 1}
                                        </Typography>
                                        <Play
                                            size={16}
                                            className="track-play-icon"
                                            style={{ color: isCurrentTrack ? 'var(--mui-palette-primary-main)' : 'inherit' }}
                                        />
                                    </ListItemIcon>

                                    {/* Track info */}
                                    <ListItemText
                                        primary={
                                            <Box
                                                sx={{
                                                    display: 'grid',
                                                    gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                                                    gap: 1,
                                                    alignItems: 'center',
                                                }}
                                            >
                                                <Box sx={{ minWidth: 0 }}>
                                                    <Typography
                                                        variant="body1"
                                                        color={isCurrentTrack ? 'primary' : 'text.primary'}
                                                        sx={{
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: 'nowrap',
                                                        }}
                                                    >
                                                        {track.title}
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
                                                        {track.artist}
                                                    </Typography>
                                                </Box>

                                                {/* Duration */}
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                    sx={{ textAlign: { xs: 'left', md: 'right' } }}
                                                >
                                                    {track.duration}
                                                </Typography>
                                            </Box>
                                        }
                                    />
                                </ListItemButton>
                            </ListItem>
                        );
                    })}
                </List>
            </Box>
        </Box>
    );
}
