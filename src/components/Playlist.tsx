import { Box, Typography, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { Play, Pause } from 'lucide-react';

export interface Track {
    id: string;
    title: string;
    artist: string;
    duration: string;
    cover?: string;
    src?: string;
}

interface PlaylistProps {
    tracks: Track[];
    currentTrack: Track | null;
    isPlaying: boolean;
    onTrackSelect: (track: Track) => void;
}

export function Playlist({ tracks, currentTrack, isPlaying, onTrackSelect }: PlaylistProps) {
    return (
        <Box sx={{ width: '100%' }}>
            <Typography variant="h3" sx={{ mb: 2 }}>
                Now Playing
            </Typography>

            <Box sx={{ maxHeight: 320, overflowY: 'auto' }}>
                <List sx={{ p: 0 }}>
                    {tracks.map((track) => {
                        const isCurrentTrack = currentTrack?.id === track.id;

                        return (
                            <ListItem key={track.id} disablePadding sx={{ mb: 1 }}>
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
                                    }}
                                >
                                    <ListItemIcon
                                        sx={{
                                            minWidth: 40,
                                            width: 40,
                                            height: 40,
                                            bgcolor: 'background.default',
                                            borderRadius: 1,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        {isCurrentTrack && isPlaying ? (
                                            <Pause size={16} style={{ color: 'var(--mui-palette-primary-main)' }} />
                                        ) : (
                                            <Play size={16} style={{ color: 'var(--mui-palette-text-secondary)' }} />
                                        )}
                                    </ListItemIcon>

                                    <ListItemText
                                        primary={track.title}
                                        secondary={track.artist}
                                        primaryTypographyProps={{
                                            sx: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
                                        }}
                                        secondaryTypographyProps={{
                                            sx: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
                                        }}
                                    />

                                    <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                                        {track.duration}
                                    </Typography>
                                </ListItemButton>
                            </ListItem>
                        );
                    })}
                </List>
            </Box>
        </Box>
    );
}
