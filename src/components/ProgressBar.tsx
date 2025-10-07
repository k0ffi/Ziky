import { Box, Slider } from '@mui/material';

interface ProgressBarProps {
    currentTime: number;
    duration: number;
    isPlaying: boolean;
    onSeek: (time: number) => void;
}

export function ProgressBar({
                                currentTime,
                                duration,
                                isPlaying,
                                onSeek,
                            }: ProgressBarProps) {
    const handleChange = (_: Event, newValue: number | number[]) => {
        onSeek(newValue as number);
    };

    if (duration === 0) return null;

    return (
        <Box
            sx={{
                position: 'fixed',
                bottom: 69, 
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
                    height: 15,
                    color: 'primary.main',
                    padding: 0,
                    '& .MuiSlider-thumb': {
                        width: 16,
                        height: 16,
                        position: 'relative',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        boxShadow: '0 0 6px rgba(187, 134, 252, 0.5)', // 💡 glow subtil violet
                        transition: 'transform 0.2s ease, width 0.2s ease, height 0.2s ease, box-shadow 0.3s ease',
                        '&:hover, &.Mui-active': {
                            width: 16,
                            height: 16,
                            boxShadow: '0 0 10px rgba(187, 134, 252, 0.7)',
                            transform: 'translateY(-50%) scale(1.1)',
                        },
                    },
                    '& .MuiSlider-rail': {
                        opacity: 0.25,
                        height: 3,
                    },
                    '& .MuiSlider-track': {
                        height: 6,
                        border: 'none',
                        boxShadow: '0 0 4px rgba(187, 134, 252, 0.3)', // effet lumineux sur la ligne
                    },
                }}
            />
        </Box>
    );
}
