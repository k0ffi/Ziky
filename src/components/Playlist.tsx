import {
    Box,
    Typography,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
} from "@mui/material";
import { Play, Pause } from "lucide-react";

export interface Track {
    id: string;
    title: string;
    artist: string;
    duration: string;
    cover?: string;
    coverUrl?: string;
    src?: string;
}

export interface Playlist {
    id: string;
    title: string;
    artist: string;
    cover: string;
    musiqueID: string[];
}


interface PlaylistProps {
    tracks: Track[];
    currentTrack: Track | null;
    isPlaying: boolean;
    onTrackSelect: (track: Track) => void;
}

export function Playlist({
                             tracks,
                             currentTrack,
                             isPlaying,
                             onTrackSelect,
                         }: PlaylistProps) {
    return (
        <Box sx={{ width: "100%", overflowX: "hidden" }}>
            <Typography
                variant="h3"
                sx={{
                    mb: 2,
                    fontWeight: 600,
                    background: "linear-gradient(90deg, #bb86fc, #00d4ff)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                }}
            >
                Playlist
            </Typography>

            <Box
                sx={{
                    maxHeight: 320,
                    overflowY: "auto",
                    overflowX: "hidden",
                    pr: 0.5,
                }}
            >
                <List sx={{ p: 0 }}>
                    {tracks.map((track) => {
                        const isCurrent = currentTrack?.id === track.id;

                        return (
                            <ListItem key={track.id} disablePadding sx={{ mb: 1 }}>
                                <ListItemButton
                                    onClick={() => onTrackSelect(track)}
                                    selected={isCurrent}
                                    sx={{
                                        borderRadius: 2,
                                        alignItems: "center",
                                        gap: 1.5,
                                        transition: "all 0.2s ease",
                                        "&.Mui-selected": {
                                            bgcolor: "rgba(187, 134, 252, 0.08)",
                                            boxShadow: isCurrent
                                                ? "0 0 15px rgba(187, 134, 252, 0.4)"
                                                : "none",
                                            "&:hover": {
                                                bgcolor: "rgba(187, 134, 252, 0.12)",
                                            },
                                        },
                                    }}
                                >
                                    {/* Cover or Play/Pause icon */}
                                    <ListItemIcon
                                        sx={{
                                            minWidth: "auto",
                                            mr: 1.5,
                                            width: 44,
                                            height: 44,
                                            borderRadius: 1.5,
                                            overflow: "hidden",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            bgcolor: "background.default",
                                            flexShrink: 0,
                                        }}
                                    >
                                        {track.cover ? (
                                            <img
                                                src={track.cover}
                                                alt={track.title}
                                                style={{
                                                    width: "100%",
                                                    height: "100%",
                                                    objectFit: "cover",
                                                }}
                                            />
                                        ) : isCurrent && isPlaying ? (
                                            <Pause
                                                size={18}
                                                style={{ color: "var(--mui-palette-primary-main)" }}
                                            />
                                        ) : (
                                            <Play
                                                size={18}
                                                style={{ color: "var(--mui-palette-text-secondary)" }}
                                            />
                                        )}
                                    </ListItemIcon>

                                    {/* Text */}
                                    <ListItemText
                                        primary={track.title}
                                        secondary={track.artist}
                                        primaryTypographyProps={{
                                            sx: {
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                                fontWeight: isCurrent ? 600 : 400,
                                                color: isCurrent
                                                    ? "primary.main"
                                                    : "text.primary",
                                            },
                                        }}
                                        secondaryTypographyProps={{
                                            sx: {
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                                color: "text.secondary",
                                            },
                                        }}
                                    />

                                    {/* Duration */}
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ ml: 1 }}
                                    >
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
