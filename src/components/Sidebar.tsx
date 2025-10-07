import { Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { Music, Download, Library } from 'lucide-react';

interface SidebarProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
    const tabs = [
        { id: 'player', label: 'Player', icon: Music },
        { id: 'downloads', label: 'Downloads', icon: Download },
        { id: 'library', label: 'Library', icon: Library },
    ];

    return (
        <Box
            sx={{
                width: 256,
                height: '100vh',
                bgcolor: 'background.paper',
                borderRight: 1,
                borderColor: 'divider',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Box sx={{ p: 3, borderBottom: 1, borderColor: 'divider' }}>
                <Typography variant="h3" color="text.primary">
                    Audio Player
                </Typography>
            </Box>

            <List sx={{ flex: 1, p: 2 }}>
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;

                    return (
                        <ListItem key={tab.id} disablePadding sx={{ mb: 1 }}>
                            <ListItemButton
                                onClick={() => onTabChange(tab.id)}
                                selected={isActive}
                                sx={{
                                    borderRadius: 2,
                                    '&.Mui-selected': {
                                        bgcolor: 'action.selected',
                                        '&:hover': {
                                            bgcolor: 'action.selected',
                                        },
                                    },
                                }}
                            >
                                <ListItemIcon sx={{ minWidth: 40 }}>
                                    <Icon size={20} />
                                </ListItemIcon>
                                <ListItemText primary={tab.label} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
        </Box>
    );
}
