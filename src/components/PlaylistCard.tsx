import { Box, Typography } from "@mui/material";
import type { Track } from "./Playlist";

export function PlaylistCard({
                                 name,
                                 tracks,
                                 onClick,
                             }: {
    name: string;
    tracks: Track[];
    onClick: () => void;
}) {
    const covers = tracks.slice(0, 4);
    const count = covers.length;

    // Intelligent layout
    let cols = 1;
    let rows = 1;

    if (count === 1) {
        cols = 1;
        rows = 1;
    } else if (count === 2) {
        cols = 2;
        rows = 1;
    } else if (count === 3) {
        cols = 3;
        rows = 1;
    } else if (count >= 4) {
        cols = 2;
        rows = 2;
    }

    return (
        <Box
            onClick={onClick}
            sx={{
                width: 180,
                cursor: "pointer",

                /* 🔥 ZERO background block → invisible container */
                background: "transparent",
                border: "none",
                boxShadow: "none",
                backdropFilter: "none",

                p: 1,
                borderRadius: 3,
                transition: "0.2s",
                "&:hover": { transform: "scale(1.04)" }
            }}
        >
            {/* COVER GRID */}
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${cols}, 1fr)`,
                    gridTemplateRows: `repeat(${rows}, 1fr)`,
                    gap: 0.4,
                    borderRadius: 2,
                    overflow: "hidden",
                    mb: 1,

                    /* carré parfait dynamique */
                    aspectRatio: "1 / 1",

                    /* Pas de bord, pas de fond */
                    background: "transparent",
                    border: "none",
                    boxShadow: "none",
                }}
            >
                {covers.map((c, i) => (
                    <Box
                        key={i}
                        component="img"
                        src={(c as any).coverUrl || c.cover}
                        sx={{
                            width: "100%",
                            height: "100%",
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
