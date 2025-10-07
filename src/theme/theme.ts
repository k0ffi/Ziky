import { createTheme, ThemeOptions } from '@mui/material/styles';

// Définir les options du thème
const getThemeOptions = (mode: 'light' | 'dark'): ThemeOptions => ({
    palette: {
        mode,
        ...(mode === 'light'
            ? {
                // Palette en mode clair
                primary: {
                    main: '#030213',
                    contrastText: '#ffffff',
                },
                secondary: {
                    main: '#f3f3f5',
                    contrastText: '#030213',
                },
                background: {
                    default: '#ffffff',
                    paper: '#ffffff',
                },
                text: {
                    primary: 'rgba(3, 2, 19, 0.87)',
                    secondary: 'rgba(113, 113, 130, 0.87)',
                },
                divider: 'rgba(0, 0, 0, 0.1)',
            }
            : {
                // Palette en mode sombre
                primary: {
                    main: '#bb86fc',
                    light: '#e1bee7',
                    dark: '#9c27b0',
                    contrastText: '#000000',
                },
                secondary: {
                    main: '#03dac6',
                    light: '#66fff9',
                    dark: '#00a896',
                    contrastText: '#000000',
                },
                background: {
                    default: '#121212',
                    paper: '#1e1e1e',
                },
                text: {
                    primary: '#ffffff',
                    secondary: 'rgba(255, 255, 255, 0.7)',
                },
                divider: 'rgba(255, 255, 255, 0.12)',
                action: {
                    active: '#ffffff',
                    hover: 'rgba(255, 255, 255, 0.08)',
                    selected: 'rgba(255, 255, 255, 0.16)',
                    disabled: 'rgba(255, 255, 255, 0.3)',
                    disabledBackground: 'rgba(255, 255, 255, 0.12)',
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
        h1: {
            fontSize: '2rem',
            fontWeight: 500,
            lineHeight: 1.5,
        },
        h2: {
            fontSize: '1.5rem',
            fontWeight: 500,
            lineHeight: 1.5,
        },
        h3: {
            fontSize: '1.25rem',
            fontWeight: 500,
            lineHeight: 1.5,
        },
        h4: {
            fontSize: '1rem',
            fontWeight: 500,
            lineHeight: 1.5,
        },
        body1: {
            fontSize: '1rem',
            fontWeight: 400,
            lineHeight: 1.5,
        },
        body2: {
            fontSize: '0.875rem',
            fontWeight: 400,
            lineHeight: 1.5,
        },
    },
    shape: {
        borderRadius: 10,
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    borderRadius: 10,
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    backgroundImage: 'none',
                },
            },
        },
    },
});

export const createAppTheme = (mode: 'light' | 'dark') => {
    return createTheme(getThemeOptions(mode));
};
