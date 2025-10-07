import { Box, Typography, Paper } from '@mui/material';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface CoverProps {
    image?: string;
    title: string;
    artist: string;
}

export function Cover({ image, title, artist }: CoverProps) {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <Paper
                elevation={3}
                sx={{
                    width: 256,
                    height: 256,
                    borderRadius: 2,
                    overflow: 'hidden',
                    bgcolor: 'background.default',
                }}
            >
                {image ? (
                    <ImageWithFallback
                        src={image}
                        alt={`${title} by ${artist}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                ) : (
                    <Box
                        sx={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'linear-gradient(135deg, rgba(187, 134, 252, 0.1) 0%, rgba(3, 218, 198, 0.1) 100%)',
                        }}
                    >
                        <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>
                            <Typography variant="h1" sx={{ mb: 1 }}>♪</Typography>
                            <Typography variant="body2">No Cover</Typography>
                        </Box>
                    </Box>
                )}
            </Paper>

            <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="text.primary" gutterBottom>
                    {title}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    {artist}
                </Typography>
            </Box>
        </Box>
    );
}
