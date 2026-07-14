import { Box, Typography } from "@mui/material";

export function ArtistCard({ name, img }: { name: string; img: string }) {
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
