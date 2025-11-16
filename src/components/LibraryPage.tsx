import { Box, Typography } from "@mui/material";
import { useRef } from "react";
import type { Track } from "./Playlist";

import { SongCard } from "./SongCard";
import { PlaylistCard } from "./PlaylistCard";
import { ArtistCard } from "./ArtistCard";

interface LibraryPageProps {
    tracks: Track[];
    currentTrack: Track | null;
    onTrackSelect: (track: Track) => void;
}

export function LibraryPage({ tracks, currentTrack, onTrackSelect }: LibraryPageProps) {
    const randomSongsRef = useRef<Track[] | null>(null);

    if (!randomSongsRef.current) {
        randomSongsRef.current = [...tracks]
            .sort(() => Math.random() - 0.5)
            .slice(0, 8);
    }

    const randomSongs = randomSongsRef.current;

    const playlists: { name: string; tracks: Track[] }[] = [];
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
        <Box sx={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <Box>
                <Typography variant="h4" sx={{ mb: 2 }}>Songs</Typography>
                <Box sx={{ display: "flex", gap: 3, overflowX: "auto", pb: 1 }}>
                    {randomSongs.map((track) => (
                        <SongCard
                            key={track.id}
                            track={track}
                            onClick={() => onTrackSelect(track)}
                        />
                    ))}
                </Box>
            </Box>

            <Box>
                <Typography variant="h4" sx={{ mb: 2 }}>Playlists</Typography>
                <Box sx={{ display: "flex", gap: 3, overflowX: "auto", pb: 1 }}>
                    {playlists.map((pl, i) => (
                        <PlaylistCard
                            key={i}
                            name={pl.name}
                            tracks={pl.tracks}
                            onClick={() => {}}
                        />
                    ))}
                </Box>
            </Box>

            <Box>
                <Typography variant="h4" sx={{ mb: 2 }}>Artists</Typography>
                <Box sx={{ display: "flex", gap: 3, overflowX: "auto", pb: 1 }}>
                    {uniqueArtists.map((a, i) => (
                        <ArtistCard key={i} name={a.name} img={a.img} />
                    ))}
                </Box>
            </Box>
        </Box>
    );
}
