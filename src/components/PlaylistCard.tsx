import { Box, Typography } from "@mui/material";
import type { Track } from "./Playlist";

const MOCK_COVER =
    "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=400";

export function PlaylistCard({
                                 name,
                                 tracks,
                                 onClick,
                             }: {
    name: string;
    tracks: Track[];
    onClick: () => void;
}) {
    let covers = tracks.slice(0, 4);

    while (covers.length < 4) {
        covers.push({
            id: "mock-" + covers.length,
            title: "Unknown",
            artist: "Unknown",
            duration: "0:00",
            coverUrl: MOCK_COVER,
        });
    }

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
                        src={c.coverUrl || MOCK_COVER}
                        sx={{
                            width: "100%",
                            height: 60,
                            objectFit: "cover",
                        }}
                    />
                ))}
            </Box>

            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {name || "Unnamed Playlist"}
            </Typography>
        </Box>
    );
}
