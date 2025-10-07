import {
    Box,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Divider,
} from "@mui/material";
import { Music, Download, Library } from "lucide-react";

interface SidebarProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
    const tabs = [
        { id: "player", label: "Player", icon: Music },
        { id: "downloads", label: "Downloads", icon: Download },
        { id: "library", label: "Library", icon: Library },
    ];

    return (
        <Box
            sx={{
                width: 256,
                height: "100vh",
                display: "flex",
                flexDirection: "column",
                bgcolor: "background.paper",
                borderRight: 1,
                borderColor: "divider",
                backdropFilter: "blur(16px)",
                boxShadow: (theme) =>
                    theme.palette.mode === "dark"
                        ? "4px 0 20px rgba(187,134,252,0.25)"
                        : "4px 0 12px rgba(98,0,238,0.1)",
            }}
        >
            {/* Header */}
            <Box sx={{ p: 3, borderBottom: 1, borderColor: "divider", textAlign: "center" }}>
                <Typography
                    variant="h5"
                    sx={{
                        fontWeight: 600,
                        letterSpacing: 1,
                        background:
                            "linear-gradient(90deg, #bb86fc 0%, #00d4ff 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                    }}
                >
                    Audio Player
                </Typography>
            </Box>

            {/* Navigation */}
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
                                    transition: "all 0.25s ease",
                                    "&.Mui-selected": {
                                        color: "primary.contrastText",
                                        background:
                                            "linear-gradient(90deg, rgba(187,134,252,0.25) 0%, rgba(0,212,255,0.15) 100%)",
                                        boxShadow: "0 0 15px rgba(187,134,252,0.35)",
                                        "&:hover": {
                                            background:
                                                "linear-gradient(90deg, rgba(187,134,252,0.3) 0%, rgba(0,212,255,0.2) 100%)",
                                        },
                                    },
                                    "&:hover": {
                                        background:
                                            "linear-gradient(90deg, rgba(187,134,252,0.15) 0%, rgba(0,212,255,0.1) 100%)",
                                        transform: "scale(1.02)",
                                    },
                                }}
                            >
                                <ListItemIcon
                                    sx={{
                                        minWidth: 40,
                                        color: isActive ? "primary.main" : "text.secondary",
                                        transition: "color 0.2s",
                                    }}
                                >
                                    <Icon size={20} />
                                </ListItemIcon>
                                <ListItemText
                                    primary={tab.label}
                                    primaryTypographyProps={{
                                        fontWeight: isActive ? 600 : 400,
                                    }}
                                />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>

            <Divider sx={{ opacity: 0.1 }} />

            {/* Footer */}
            <Box
                sx={{
                    p: 2,
                    textAlign: "center",
                    color: "text.secondary",
                    fontSize: 12,
                    letterSpacing: 0.5,
                }}
            >
                v1.0 • Glass Neon
            </Box>
        </Box>
    );
}
