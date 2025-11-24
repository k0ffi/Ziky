import {
    Box,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Tooltip,
} from "@mui/material";
import { Music, Download, Library, Mic } from "lucide-react"; // 👈 Mic ajouté
import { useState } from "react";

interface SidebarProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
    const [collapsed, setCollapsed] = useState(false);

    // 🟣 Onglets disponibles, Shazam inclus
    const tabs = [
        { id: "player", label: "Player", icon: Music },
        { id: "downloads", label: "Downloads", icon: Download },
        { id: "library", label: "Library", icon: Library },
        { id: "shazam", label: "Identify", icon: Mic }, // 🔥 Nouvel onglet
    ];

    return (
        <Box
            sx={{
                width: collapsed ? 72 : 256,
                height: "100vh",
                display: "flex",
                flexDirection: "column",
                transition: "width 0.3s ease",
                overflow: "hidden",

                // Full transparent
                backgroundColor: "transparent !important",
                background: "transparent !important",
                border: "none !important",
                boxShadow: "none !important",
                backdropFilter: "none !important",
                WebkitBackdropFilter: "none !important",
            }}
        >
            {/* HEADER */}
            <Box sx={{ p: 3, textAlign: collapsed ? "center" : "left" }}>
                {!collapsed ? (
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 600,
                            letterSpacing: 1,
                            background: "linear-gradient(90deg, #bb86fc 0%, #00d4ff 100%)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                        }}
                    >
                        Audio Player
                    </Typography>
                ) : (
                    <Music size={24} color="#bb86fc" />
                )}
            </Box>

            {/* NAVIGATION */}
            <List sx={{ flex: 1, p: collapsed ? 1 : 2 }}>
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;

                    const buttonContent = (
                        <ListItemButton
                            onClick={() => onTabChange(tab.id)}
                            selected={isActive}
                            sx={{
                                transition: "all 0.25s ease",
                                justifyContent: collapsed ? "center" : "flex-start",
                                borderRadius: 2,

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
                                    minWidth: collapsed ? "auto" : 40,
                                    color: isActive ? "primary.main" : "text.secondary",
                                    display: "flex",
                                    justifyContent: "center",
                                }}
                            >
                                <Icon size={20} />
                            </ListItemIcon>

                            {!collapsed && (
                                <ListItemText
                                    primary={tab.label}
                                    primaryTypographyProps={{
                                        fontWeight: isActive ? 600 : 400,
                                    }}
                                />
                            )}
                        </ListItemButton>
                    );

                    return (
                        <ListItem key={tab.id} disablePadding sx={{ mb: 1 }}>
                            {collapsed ? (
                                <Tooltip title={tab.label} placement="right">
                                    {buttonContent}
                                </Tooltip>
                            ) : (
                                buttonContent
                            )}
                        </ListItem>
                    );
                })}
            </List>
        </Box>
    );
}
