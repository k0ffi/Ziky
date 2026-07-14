import { Box, Typography, Paper } from '@mui/material';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useState, useEffect } from 'react';

interface CoverProps {
    image?: string;
    title: string;
    artist: string;
}

export function Cover({ image, title, artist }: CoverProps) {
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        setLoaded(false);
    }, [image]);

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 3,
            }}
        >
            {/* 💿 Pochette avec glow + pulsation */}
            <Paper
                elevation={0}
                sx={{
                    width: 256,
                    height: 256,
                    borderRadius: 3,
                    overflow: 'hidden',
                    position: 'relative',
                    background: 'rgba(255,255,255,0.03)',
                    transform: loaded ? 'scale(1)' : 'scale(0.97)',
                    opacity: loaded ? 1 : 0.85,
                    transition: 'opacity 0.6s ease, transform 0.4s ease',

                    /* 💫 Halo radial + pulsation */
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        inset: '-20px',
                        borderRadius: 'inherit',
                        background:
                            'radial-gradient(circle at center, rgba(187,134,252,0.45) 0%, rgba(0,212,255,0.25) 50%, transparent 80%)',
                        zIndex: -1,
                        filter: 'blur(25px)',
                        opacity: loaded ? 1 : 0,
                        animation: 'pulseGlow 5s ease-in-out infinite',
                    },

                    '@keyframes pulseGlow': {
                        '0%, 100%': { opacity: 0.5, transform: 'scale(1)' },
                        '50%': { opacity: 1, transform: 'scale(1.03)' },
                    },
                }}
            >
                {image ? (
                    <ImageWithFallback
                        key={image} // 🔁 force re-render si image change
                        src={image}
                        alt={`${title} by ${artist}`}
                        onLoad={() => setLoaded(true)}
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            transition: 'transform 0.5s ease',
                        }}
                    />
                ) : (
                    <Box
                        sx={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background:
                                'linear-gradient(135deg, rgba(187, 134, 252, 0.1) 0%, rgba(3, 218, 198, 0.1) 100%)',
                        }}
                    >
                        <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>
                            <Typography variant="h1" sx={{ mb: 1 }}>
                                ♪
                            </Typography>
                            <Typography variant="body2">No Cover</Typography>
                        </Box>
                    </Box>
                )}
            </Paper>

            {/* 🎵 Infos titre/artiste */}
            <Box sx={{ textAlign: 'center' }}>
                <Typography
                    variant="h6"
                    color="text.primary"
                    gutterBottom
                    sx={{
                        fontWeight: 600,
                        textShadow: '0 0 10px rgba(187,134,252,0.3)',
                    }}
                >
                    {title}
                </Typography>
                <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{ opacity: 0.8 }}
                >
                    {artist}
                </Typography>
            </Box>
        </Box>
    );
}
