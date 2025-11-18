import {
    Box,
    Typography,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Dialog,
    DialogTitle,
    DialogContent,
    TextField,
    Divider,
} from "@mui/material";

import { ArrowBack, Add, Delete } from "@mui/icons-material";
import { Play, Pause } from "lucide-react";
import type { Playlist, Track } from "./Playlist";
import { getAlbumConnection } from "../api/albumSignalRClient";
import { useState } from "react";

interface Props {
    playlistId: string;
    albums: Playlist[];
    tracks: Track[];
    onBack: () => void;
    onTrackSelect: (track: Track) => void;
    onOpenPlaylist: (id: string) => void;
    onAlbumsUpdated: (albums: Playlist[]) => void;
    currentTrack?: Track | null;
    isPlaying?: boolean;
}

export function PlaylistPage({
                                 playlistId,
                                 albums,
                                 tracks,
                                 onBack,
                                 onTrackSelect,
                                 onOpenPlaylist,
                                 onAlbumsUpdated,
                                 currentTrack,
                                 isPlaying,
                             }: Props) {

    const playlist = albums.find(a => a.id === playlistId);

    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState("");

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

    const filteredTracks = tracks.filter(t =>
        t.title.toLowerCase().includes(query.toLowerCase()) ||
        t.artist.toLowerCase().includes(query.toLowerCase())
    );

    // ---------------------------------------------------------
    // 🔥 Ajouter une musique
    // ---------------------------------------------------------
    const addMusic = async (musicId: string) => {
        const conn = getAlbumConnection();
        if (!conn) return console.error("SignalR not ready");

        await conn.invoke("AddMusicToAlbumSignalR", {
            albumId: playlistId,
            musicId,
        });

        const updated = await conn.invoke<Playlist[]>("GetAllAlbumsSignalR");
        onAlbumsUpdated(updated);

        setSearchOpen(false);
        setQuery("");
    };

    // ---------------------------------------------------------
    // 🗑️ Supprimer une musique
    // ---------------------------------------------------------
    const removeMusic = async (musicId: string) => {
        const conn = getAlbumConnection();
        if (!conn) return console.error("SignalR not ready");

        await conn.invoke("RemoveMusicFromAlbumSignalR", playlistId, musicId);

        const updated = await conn.invoke<Playlist[]>("GetAllAlbumsSignalR");
        onAlbumsUpdated(updated);
    };

    // ---------------------------------------------------------
    // 🗑️ Supprimer la playlist
    // ---------------------------------------------------------
    const deleteAlbum = async () => {
        const conn = getAlbumConnection();
        if (!conn) return console.error("SignalR not ready");

        await conn.invoke("RemoveAlbumSignalR", playlistId);

        const updated = await conn.invoke<Playlist[]>("GetAllAlbumsSignalR");
        onAlbumsUpdated(updated);

        onBack();
    };

    // UI -----------------------------------------------------
    return (
        <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 3 }}>

            {/* HEADER */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                {/* BACK */}
                <IconButton
                    onClick={onBack}
                    sx={{
                        bgcolor: "rgba(255,255,255,0.1)",
                        backdropFilter: "blur(10px)",
                        "&:hover": { bgcolor: "rgba(255,255,255,0.2)" }
                    }}
                >
                    <ArrowBack />
                </IconButton>

                {/* TITLE */}
                <Typography
                    variant="h4"
                    sx={{
                        fontWeight: 700,
                        background: "linear-gradient(90deg, #bb86fc, #00d4ff)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        flex: 1,
                    }}
                >
                    {playlist.title}
                </Typography>

                {/* ADD MUSIC */}
                <IconButton
                    onClick={() => setSearchOpen(true)}
                    sx={{
                        bgcolor: "rgba(255,255,255,0.1)",
                        backdropFilter: "blur(10px)",
                        "&:hover": { bgcolor: "rgba(255,255,255,0.2)" }
                    }}
                >
                    <Add />
                </IconButton>

                {/* DELETE ALBUM */}
                <IconButton
                    onClick={deleteAlbum}
                    sx={{
                        bgcolor: "rgba(255,0,0,0.15)",
                        backdropFilter: "blur(10px)",
                        "&:hover": { bgcolor: "rgba(255,0,0,0.25)" }
                    }}
                >
                    <Delete />
                </IconButton>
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
                                    {/* Cover */}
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
                                    />

                                    <Typography variant="body2" color="text.secondary">
                                        {track.duration}
                                    </Typography>

                                    {/* DELETE MUSIC BUTTON */}
                                    <IconButton
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            removeMusic(track.id);
                                        }}
                                        sx={{ ml: 1, color: "red" }}
                                    >
                                        <Delete />
                                    </IconButton>
                                </ListItemButton>
                            </ListItem>
                        );
                    })}
                </List>
            </Box>

            {/* ➕ SEARCH MODAL */}
            <Dialog
                open={searchOpen}
                onClose={() => setSearchOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Ajouter une musique</DialogTitle>
                <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>

                    <TextField
                        autoFocus
                        fullWidth
                        label="Rechercher"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                    />

                    <Divider sx={{ my: 1 }} />

                    <List>
                        {filteredTracks.map(t => (
                            <ListItemButton
                                key={t.id}
                                onClick={() => addMusic(t.id)}
                                sx={{
                                    borderRadius: 1,
                                    mb: 1,
                                    display: "flex",
                                    gap: 2,
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 50,
                                        height: 50,
                                        borderRadius: 1.5,
                                        overflow: "hidden",
                                        flexShrink: 0,
                                    }}
                                >
                                    <img
                                        src={t.cover}
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover"
                                        }}
                                    />
                                </Box>

                                <ListItemText
                                    primary={t.title}
                                    secondary={t.artist}
                                />
                            </ListItemButton>
                        ))}
                    </List>

                </DialogContent>
            </Dialog>

        </Box>
    );
}
