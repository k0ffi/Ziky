import { Box, Typography } from "@mui/material";
import { useRef } from "react";
import type {Playlist, Track} from "./Playlist";

import { SongCard } from "./SongCard";
import { PlaylistCard } from "./PlaylistCard";
import { ArtistCard } from "./ArtistCard";

interface LibraryPageProps {
    tracks: Track[];
    albums: Playlist[];
    currentTrack: Track | null;
    onTrackSelect: (track: Track) => void;
    onOpenPlaylist: (id: string) => void;
}

export function LibraryPage({ tracks, albums, currentTrack, onTrackSelect,onOpenPlaylist }: LibraryPageProps) {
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

        /* Glass */
        background: "rgba(120, 60, 255, 0.06)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",

        border: "none",

        boxShadow: `
            inset 0 0 20px rgba(255,255,255,0.12),
            inset 0 0 6px rgba(255,255,255,0.18),
            0 4px 12px rgba(0, 0, 0, 0.25)
        `,

        "&:before": {
            content: '""',
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            background:
                "linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0))",
            pointerEvents: "none",
            zIndex: 1,
        },

        "&:after": {
            content: '""',
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            pointerEvents: "none",
            zIndex: 1,

            background: `
                linear-gradient(
                    to right,
                    rgba(255,255,255,0.10) 0%,
                    rgba(255,255,255,0) 10%,
                    rgba(255,255,255,0) 90%,
                    rgba(255,255,255,0.10) 100%
                )
            `,
        },
    } as const;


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

        </Box>
    );
}
