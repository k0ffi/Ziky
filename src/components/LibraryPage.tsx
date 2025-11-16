import { Box, Typography } from "@mui/material";
import type { Track } from "./Playlist";

// ----------------------------------------------------------------------
// 🔥 Helper components (mini-cards)
// ----------------------------------------------------------------------

function SongCard({ track, onClick }: { track: Track; onClick: () => void }) {
    return (
        <Box
            onClick={onClick}
            sx={{
                width: 150,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                transition: "0.2s",
                "&:hover": { transform: "scale(1.05)" }
            }}
        >
            <Box
                component="img"
                src={track.cover}
                sx={{
                    width: "100%",
                    height: 150,
                    borderRadius: 2,
                    objectFit: "cover",
                    mb: 1,
                    boxShadow: "0 4px 20px rgba(0,0,0,0.3)"
                }}
            />
            <Typography variant="body1" noWrap sx={{ fontWeight: 600 }}>
                {track.title}
            </Typography>
            <Typography variant="body2" noWrap color="text.secondary">
                {track.artist}
            </Typography>
        </Box>
    );
}

function PlaylistCard({
                          name,
                          tracks,
                          onClick,
                      }: {
    name: string;
    tracks: Track[];
    onClick: () => void;
}) {
    const covers = tracks.slice(0, 4);

    return (
        <Box
            onClick={onClick}
            sx={{
                width: 180,
                cursor: "pointer",
                p: 1,
                borderRadius: 3,
                backdropFilter: "blur(10px)",
                bgcolor: "rgba(255,255,255,0.05)",
                transition: "0.2s",
                "&:hover": { transform: "scale(1.04)" }
            }}
        >
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gridTemplateRows: "1fr 1fr",
                    gap: 0.3,
                    overflow: "hidden",
                    borderRadius: 2,
                    mb: 1
                }}
            >
                {covers.map((c, i) => (
                    <Box
                        key={i}
                        component="img"
                        src={c.cover}
                        sx={{
                            width: "100%",
                            height: 60,
                            objectFit: "cover",
                        }}
                    />
                ))}
            </Box>

            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {name}
            </Typography>
        </Box>
    );
}

function ArtistCard({ name, img }: { name: string; img: string }) {
    return (
        <Box sx={{ width: 140, textAlign: "center", cursor: "pointer" }}>
            <Box
                component="img"
                src={img}
                sx={{
                    width: 140,
                    height: 140,
                    borderRadius: "50%",
                    objectFit: "cover",
                    mb: 1,
                    boxShadow: "0 4px 20px rgba(0,0,0,0.4)"
                }}
            />
            <Typography variant="body1" fontWeight={600} noWrap>
                {name}
            </Typography>
        </Box>
    );
}



interface LibraryPageProps {
    tracks: Track[];
    currentTrack: Track | null;
    onTrackSelect: (track: Track) => void;
}

export function LibraryPage({ tracks, currentTrack, onTrackSelect }: LibraryPageProps) {
    // ------------------------------------------------------------------
    // SONG SECTION → 8 morceaux aléatoires
    // ------------------------------------------------------------------
    const randomSongs = [...tracks]
        .sort(() => Math.random() - 0.5)
        .slice(0, 8);

    // ------------------------------------------------------------------
    // PLAYLIST SECTION → groupes de 8 morceaux
    // (pas de vraie playlist backend → on les génère automatiquement)
    // ------------------------------------------------------------------
    const playlists = [];
    const chunkSize = 8;

    for (let i = 0; i < tracks.length; i += chunkSize) {
        playlists.push({
            name: `Playlist no.${playlists.length + 1}`,
            tracks: tracks.slice(i, i + chunkSize),
        });
    }

    const uniqueArtists = Array.from(
        new Map(tracks.map((t) => [t.artist, t.cover])).entries()
    )
        .slice(0, 5)
        .map(([artist, img]) => ({ name: artist, img }));


    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {/* SONGS */}
            <Box>
                <Typography variant="h4" sx={{ mb: 2 }}>Songs</Typography>
                <Box sx={{ display: "flex", gap: 3, overflowX: "auto" }}>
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
                <Typography variant="h4" sx={{ mb: 2 }}>Playlist</Typography>
                <Box sx={{ display: "flex", gap: 3, overflowX: "auto" }}>
                    {playlists.map((pl, i) => (
                        <PlaylistCard
                            key={i}
                            name={pl.name}
                            tracks={pl.tracks}
                            onClick={() => {
                                // Future: ouvrir PlaylistPage
                            }}
                        />
                    ))}
                </Box>
            </Box>

            {/* ARTISTS */}
            <Box>
                <Typography variant="h4" sx={{ mb: 2 }}>Artists</Typography>
                <Box sx={{ display: "flex", gap: 3, overflowX: "auto" }}>
                    {uniqueArtists.map((a, i) => (
                        <ArtistCard key={i} name={a.name} img={a.img} />
                    ))}
                </Box>
            </Box>
        </Box>
    );
}
