import { Box, Typography } from "@mui/material";
import type { Track } from "./Playlist";

const MOCK_COVER =
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400";

export function SongCard({ track, onClick }: { track: Track; onClick: () => void }) {
    const cover = track.cover || MOCK_COVER;
    const title = track.title || "Unknown Title";
    const artist = track.artist || "Unknown Artist";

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
                src={cover}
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
                {title}
            </Typography>
            <Typography variant="body2" noWrap color="text.secondary">
                {artist}
            </Typography>
        </Box>
    );
}
