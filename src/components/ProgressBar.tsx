import { Box, Slider, useTheme } from '@mui/material';

export function ProgressBar({
                                currentTime,
                                duration,
                                isPlaying,
                                onSeek,
                            }: ProgressBarProps) {
    const theme = useTheme();
    const handleChange = (_: Event, newValue: number | number[]) => onSeek(newValue as number);

    if (duration === 0) return null;

    const glowColor = theme.palette.primary.main;
    const secondaryGlow = theme.palette.secondary.main;

    return (
        <Box
            sx={{
                position: 'fixed',
                bottom: 73,
                left: 0,
                right: 0,
                zIndex: 60,
                bgcolor: 'transparent',
            }}
        >
            <Slider
                value={currentTime}
                max={duration}
                onChange={handleChange}
                aria-label="progress"
                sx={{
                    width: '100%',
                    height: 14,
                    color: theme.palette.primary.main,
                    padding: 0,
                    '& .MuiSlider-thumb': {
                        width: 16,
                        height: 16,
                        transform: 'translateY(-50%)',
                        boxShadow: `0 0 8px ${glowColor}`,
                        transition: 'all 0.25s ease',
                        '&:hover, &.Mui-active': {
                            width: 18,
                            height: 18,
                            boxShadow: `0 0 14px ${secondaryGlow}`,
                            transform: 'translateY(-50%) scale(1.1)',
                        },
                    },
                    '& .MuiSlider-rail': {
                        opacity: 0.2,
                        height: 4,
                    },
                    '& .MuiSlider-track': {
                        height: 6,
                        border: 'none',
                        background: `linear-gradient(90deg, ${glowColor}, ${secondaryGlow})`,
                        boxShadow: `0 0 6px ${glowColor}`,
                    },
                }}
            />
        </Box>
    );
}

