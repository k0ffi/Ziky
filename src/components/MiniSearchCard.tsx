import { Box, Typography, Paper } from '@mui/material';

interface MiniSearchCardProps {
    title: string;
    artist: string;
    thumbnail: string;
    onClick: () => void;
}

export function MiniSearchCard({ title, artist, thumbnail, onClick }: MiniSearchCardProps) {
    return (
        <Paper
            onClick={onClick}
            elevation={3}
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 1.5,
                borderRadius: 2,
                cursor: 'pointer',
                transition: 'transform 0.2s ease, box-shadow 0.3s ease',
                bgcolor: 'rgba(255,255,255,0.02)',
                backdropFilter: 'blur(8px)',
                '&:hover': {
                    transform: 'scale(1.02)',
                    boxShadow: '0 0 12px rgba(187, 134, 252, 0.3)',
                },
            }}
        >
            <Box
                component="img"
                src={thumbnail}
                alt={title}
                sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    objectFit: 'cover',
                    flexShrink: 0,
                }}
            />
            <Box sx={{ overflow: 'hidden', flex: 1 }}>
                <Typography
                    variant="body1"
                    noWrap
                    sx={{ fontWeight: 500, color: 'text.primary' }}
                >
                    {title}
                </Typography>
                <Typography
                    variant="body2"
                    noWrap
                    sx={{ color: 'text.secondary' }}
                >
                    {artist}
                </Typography>
            </Box>
        </Paper>
    );
}
