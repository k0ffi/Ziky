import { createTheme, ThemeOptions } from '@mui/material/styles';

const getThemeOptions = (mode: 'light' | 'dark'): ThemeOptions => ({
    palette: {
        mode,
        ...(mode === 'light'
            ? {
                primary: {
                    main: '#6200EE',
                    contrastText: '#ffffff',
                },
                secondary: {
                    main: '#03DAC6',
                },
                background: {
                    default: '#f9f9fb',
                    paper: '#ffffff',
                },
                text: {
                    primary: '#030213',
                    secondary: 'rgba(113, 113, 130, 0.87)',
                },
                divider: 'rgba(0,0,0,0.1)',
            }
            : {
                primary: {
                    main: '#bb86fc',
                    light: '#e1bee7',
                    dark: '#9c27b0',
                    contrastText: '#000',
                },
                secondary: {
                    main: '#03dac6',
                    light: '#66fff9',
                    dark: '#00a896',
                    contrastText: '#000',
                },
                background: {
                    default: '#121212',
                    paper: '#1e1e1e',
                },
                text: {
                    primary: '#ffffff',
                    secondary: 'rgba(255,255,255,0.7)',
                },
                divider: 'rgba(255,255,255,0.12)',
                action: {
                    active: '#fff',
                    hover: 'rgba(255,255,255,0.08)',
                    selected: 'rgba(255,255,255,0.16)',
                    disabled: 'rgba(255,255,255,0.3)',
                    disabledBackground: 'rgba(255,255,255,0.12)',
                },
            }),
    },

    typography: {
        fontFamily: [
            '-apple-system',
            'BlinkMacSystemFont',
            '"Segoe UI"',
            'Roboto',
            '"Helvetica Neue"',
            'Arial',
            'sans-serif',
        ].join(','),
        h1: { fontSize: '2rem', fontWeight: 600 },
        h2: { fontSize: '1.5rem', fontWeight: 500 },
        h3: { fontSize: '1.25rem', fontWeight: 500 },
        h4: { fontSize: '1rem', fontWeight: 500 },
        body1: { fontSize: '1rem', fontWeight: 400 },
        body2: { fontSize: '0.875rem', fontWeight: 400 },
    },

    shape: {
        borderRadius: 10,
    },

    /* 🧊 Overrides globaux pour le rendu Glass / Neon */
    components: {
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backdropFilter: 'blur(20px)',
                    background:
                        mode === 'dark'
                            ? 'linear-gradient(145deg, rgba(187,134,252,0.08) 0%, rgba(3,218,198,0.08) 100%)'
                            : 'linear-gradient(145deg, rgba(98,0,238,0.05) 0%, rgba(3,218,198,0.05) 100%)',
                    boxShadow:
                        mode === 'dark'
                            ? '0 0 20px rgba(187,134,252,0.25), 0 0 40px rgba(3,218,198,0.1)'
                            : '0 0 10px rgba(98,0,238,0.15)',
                    border: '1px solid rgba(255,255,255,0.08)',
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    textTransform: 'none',
                    fontWeight: 500,
                    background:
                        mode === 'dark'
                            ? 'linear-gradient(90deg, #bb86fc 0%, #03dac6 100%)'
                            : 'linear-gradient(90deg, #6200EE 0%, #03DAC6 100%)',
                    color: '#fff',
                    boxShadow:
                        '0 0 15px rgba(187,134,252,0.4), 0 0 30px rgba(3,218,198,0.2)',
                    '&:hover': {
                        filter: 'brightness(1.1)',
                        boxShadow:
                            '0 0 25px rgba(187,134,252,0.5), 0 0 50px rgba(3,218,198,0.3)',
                    },
                },
            },
        },
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    transition: 'all 0.25s ease',
                    '&.Mui-selected': {
                        background:
                            'linear-gradient(90deg, rgba(187,134,252,0.25) 0%, rgba(0,212,255,0.15) 100%)',
                        boxShadow: '0 0 15px rgba(187,134,252,0.3)',
                    },
                    '&:hover': {
                        background:
                            'linear-gradient(90deg, rgba(187,134,252,0.15) 0%, rgba(0,212,255,0.1) 100%)',
                        transform: 'scale(1.02)',
                    },
                },
            },
        },
    },
});

export const createAppTheme = (mode: 'light' | 'dark') =>
    createTheme(getThemeOptions(mode));
