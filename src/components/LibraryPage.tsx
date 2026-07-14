import { Box, Typography, IconButton, Dialog, DialogTitle, DialogContent, TextField, Button } from "@mui/material";
import { useRef, useState } from "react";
import type { Playlist, Track } from "./Playlist";

import { SongCard } from "./SongCard";
import { PlaylistCard } from "./PlaylistCard";
import { ArtistCard } from "./ArtistCard";
import { Add } from "@mui/icons-material";
import { getAlbumConnection } from "../api/albumSignalRClient";

interface LibraryPageProps {
    tracks: Track[];
    albums: Playlist[];
    currentTrack: Track | null;
    onTrackSelect: (track: Track) => void;
    onOpenPlaylist: (id: string) => void;
    onAlbumsUpdated: (albums: Playlist[]) => void;
}

export function LibraryPage({
                                tracks,
                                albums,
                                currentTrack,
                                onTrackSelect,
                                onOpenPlaylist,
                                onAlbumsUpdated,
                            }: LibraryPageProps) {

    const [openCreate, setOpenCreate] = useState(false);
    const [newName, setNewName] = useState("");

    const randomSongsRef = useRef<Track[] | null>(null);

    if (!randomSongsRef.current) {
        randomSongsRef.current = [...tracks]
            .sort(() => Math.random() - 0.5)
            .slice(0, 6);
    }

    const randomSongs = randomSongsRef.current;

    const uniqueArtists = Array.from(
        new Map(tracks.map((t) => [t.artist, t.cover])).entries()
    )
        .slice(0, 5)
        .map(([artist, img]) => ({ name: artist, img }));

    const panelStyle = {
        position: "relative",
        borderRadius: "20px",
        overflow: "hidden",
        p: 3,
        display: "flex",
        gap: 3,
        overflowX: "auto",

        background: "rgba(120, 60, 255, 0.06)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",

        border: "none",

        boxShadow: `
            inset 0 0 20px rgba(255,255,255,0.12),
            inset 0 0 6px rgba(255,255,255,0.18),
            0 4px 12px rgba(0, 0, 0, 0.25)
        `,
    } as const;

    // ----------------------------------------------------------
    // 🟣 CREATE PLAYLIST
    // ----------------------------------------------------------
    const createPlaylist = async () => {
        if (!newName.trim()) return;

        const conn = getAlbumConnection();
        if (!conn) return console.error("AlbumHub not connected");

        // 1️⃣ Crée la playlist
        await conn.invoke("CreateAlbumSignalR", newName.trim());

        // 2️⃣ Récupère la liste à jour
        const updated = await conn.invoke<Playlist[]>("GetAllAlbumsSignalR");

        // 3️⃣ Met à jour App.tsx → albums
        onAlbumsUpdated(updated);

        setNewName("");
        setOpenCreate(false);
    };


    // UI --------------------------------------------
    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 6 }}>

            {/* SONGS */}
            <Box>
                <Typography variant="h4" sx={{ mb: 2 }}>Songs</Typography>
                <Box sx={panelStyle}>
                    {randomSongs.map((track) => (
                        <SongCard
                            key={track.id}
                            track={track}
                            onClick={() => onTrackSelect(track)}
                        />
                    ))}
                </Box>
            </Box>

            {/* PLAYLISTS */}
            <Box>
                <Typography variant="h4" sx={{ mb: 2 }}>Playlists</Typography>

                <Box sx={panelStyle}>

                    {/* EXISTING PLAYLISTS */}
                    {albums.map((album) => {
                        const playlistTracks = tracks.filter(t =>
                            album.musiqueID.includes(t.id)
                        );

                        return (
                            <PlaylistCard
                                key={album.id}
                                name={album.title}
                                tracks={playlistTracks}
                                onClick={() => onOpenPlaylist(album.id)}
                            />
                        );
                    })}

                    {/* ➕ ADD PLAYLIST CARD — maintenant à droite */}
                    <Box
                        onClick={() => setOpenCreate(true)}
                        sx={{
                            width: 160,
                            height: 160,
                            borderRadius: "20px",
                            border: "2px dashed rgba(255,255,255,0.3)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            cursor: "pointer",
                            transition: "0.2s",
                            "&:hover": {
                                borderColor: "white",
                                background: "rgba(255,255,255,0.1)",
                            },
                        }}
                    >
                        <Add sx={{ fontSize: 40 }} />
                    </Box>
                </Box>
            </Box>


            {/* ARTISTS */}
            <Box>
                <Typography variant="h4" sx={{ mb: 2 }}>Artists</Typography>
                <Box sx={panelStyle}>
                    {uniqueArtists.map((a, i) => (
                        <ArtistCard key={i} name={a.name} img={a.img} />
                    ))}
                </Box>
            </Box>

            {/* POPUP: CREATE PLAYLIST */}
            <Dialog open={openCreate} onClose={() => setOpenCreate(false)}>
                <DialogTitle>Créer une playlist</DialogTitle>
                <DialogContent
                    sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}
                >
                    <TextField
                        label="Nom de la playlist"
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                        fullWidth
                    />

                    <Button
                        variant="contained"
                        onClick={createPlaylist}
                        disabled={!newName.trim()}
                    >
                        Créer
                    </Button>
                </DialogContent>
            </Dialog>

        </Box>
    );
}
