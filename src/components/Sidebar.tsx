import {
    Box,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Divider,
    IconButton,
    Tooltip,
} from "@mui/material";
import { Music, Download, Library, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

interface SidebarProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
    const [collapsed, setCollapsed] = useState(false);

    const tabs = [
        { id: "player", label: "Player", icon: Music },
        { id: "downloads", label: "Downloads", icon: Download },
        { id: "library", label: "Library", icon: Library },
    ];

    return (
        <Box
            sx={{
                width: collapsed ? 72 : 256,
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
                transition: "width 0.3s ease",
                overflow: "hidden",
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    p: 3,
                    borderBottom: 1,
                    borderColor: "divider",
                    textAlign: collapsed ? "center" : "left",
                    position: "relative",
                }}
            >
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

                {/* Collapse / Expand Button */}
                <IconButton
                    size="small"
                    onClick={() => setCollapsed(!collapsed)}
                    sx={{
                        position: "absolute",
                        top: "99%", // 🔽 descend le bouton
                        right: collapsed ? "8px" : "-12px",
                        transform: "translateY(-50%)",
                        bgcolor: "background.paper",
                        border: "1px solid rgba(255,255,255,0.1)",
                        boxShadow: "0 0 10px rgba(187,134,252,0.3)",
                        transition: "all 0.3s ease",
                        "&:hover": {
                            bgcolor: "action.hover",
                            transform: "translateY(-50%) scale(1.05)",
                        },
                    }}

                >
                    {collapsed ? (
                        <ChevronRight size={18} />
                    ) : (
                        <ChevronLeft size={18} />
                    )}
                </IconButton>
            </Box>

            {/* Navigation */}
            <List sx={{ flex: 1, p: 2 }}>
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;

                    const buttonContent = (
                        <ListItemButton
                            onClick={() => onTabChange(tab.id)}
                            selected={isActive}
                            sx={{
                                borderRadius: 2,
                                transition: "all 0.25s ease",
                                justifyContent: collapsed ? "center" : "flex-start",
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
                                    transition: "color 0.2s",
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

            <Divider sx={{ opacity: 0.1 }} />

            {/* Footer */}
            {!collapsed && (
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
            )}
        </Box>
    );
}
