import {
    Box,
    Typography,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
} from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { Play, Pause } from "lucide-react";
import type { Playlist, Track } from "./Playlist";

interface Props {
    playlistId: string;
    albums: Playlist[];
    tracks: Track[];
    onBack: () => void;
    onTrackSelect: (track: Track) => void;
    currentTrack?: Track | null;
    isPlaying?: boolean;
}

export function PlaylistPage({
                                 playlistId,
                                 albums,
                                 tracks,
                                 onBack,
                                 onTrackSelect,
                                 currentTrack,
                                 isPlaying,
                             }: Props) {

    const playlist = albums.find(a => a.id === playlistId);

    if (!playlist) {
        return (
            <Box sx={{ p: 3 }}>
                <IconButton onClick={onBack}>
                    <ArrowBack />
                </IconButton>
                <Typography variant="h5" sx={{ mt: 2 }}>
                    Playlist introuvable
                </Typography>
            </Box>
        );
    }

    const musics = tracks.filter(t => playlist.musiqueID.includes(t.id));

    return (
        <Box
            sx={{
                p: 3,
                display: "flex",
                flexDirection: "column",
                gap: 3,
                overflowY: "auto",
            }}
        >

            {/* HEADER */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <IconButton
                    onClick={onBack}
                    sx={{
                        bgcolor: "rgba(255,255,255,0.1)",
                        backdropFilter: "blur(10px)",
                        "&:hover": {
                            bgcolor: "rgba(255,255,255,0.2)"
                        }
                    }}
                >
                    <ArrowBack />
                </IconButton>

                <Typography
                    variant="h4"
                    sx={{
                        fontWeight: 700,
                        background: "linear-gradient(90deg, #bb86fc, #00d4ff)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                    }}
                >
                    {playlist.title}
                </Typography>
            </Box>

            {/* MUSIC LIST */}
            <Box
                sx={{
                    borderRadius: "20px",
                    p: 3,
                    background: "rgba(120, 60, 255, 0.06)",
                    backdropFilter: "blur(18px)",
                    WebkitBackdropFilter: "blur(18px)",
                    boxShadow: `
                        inset 0 0 20px rgba(255,255,255,0.12),
                        inset 0 0 6px rgba(255,255,255,0.18),
                        0 4px 12px rgba(0,0,0,0.25)
                    `,
                }}
            >
                <List>
                    {musics.map(track => {
                        const isCurrent = currentTrack?.id === track.id;

                        return (
                            <ListItem key={track.id} disablePadding sx={{ mb: 1 }}>
                                <ListItemButton
                                    selected={isCurrent}
                                    onClick={() => onTrackSelect(track)}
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
                                    {/* Image / Play / Pause */}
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
                                            <Pause size={18} />
                                        ) : (
                                            <Play size={18} />
                                        )}
                                    </ListItemIcon>

                                    <ListItemText
                                        primary={track.title}
                                        secondary={track.artist}
                                        primaryTypographyProps={{
                                            sx: {
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                                fontWeight: isCurrent ? 600 : 400,
                                            },
                                        }}
                                        secondaryTypographyProps={{
                                            sx: {
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                                opacity: 0.7,
                                            },
                                        }}
                                    />

                                    <Typography variant="body2" color="text.secondary">
                                        {track.duration}
                                    </Typography>
                                </ListItemButton>
                            </ListItem>
                        );
                    })}
                </List>

                {musics.length === 0 && (
                    <Typography sx={{ mt: 2 }} color="text.secondary">
                        Playlist vide.
                    </Typography>
                )}
            </Box>

        </Box>
    );
}
