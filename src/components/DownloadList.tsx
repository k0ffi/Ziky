import { Box, Typography, Paper, IconButton, LinearProgress, List, ListItem } from '@mui/material';
import { Download, X, CheckCircle, Clock } from 'lucide-react';

export interface DownloadItem {
    id: string;
    url: string;
    title?: string;
    status: 'pending' | 'downloading' | 'completed' | 'error' | 'failed';
    progress?: number;
}

interface DownloadListProps {
    items: DownloadItem[];
    onRemove: (id: string) => void;
}

export function DownloadList({ items, onRemove }: DownloadListProps) {
    const getStatusIcon = (status: DownloadItem['status']) => {
        switch (status) {
            case 'pending':
                return <Clock size={16} style={{ color: 'var(--mui-palette-text-secondary)' }} />;
            case 'downloading':
                return <Download size={16} style={{ color: '#2196f3' }} />;
            case 'completed':
                return <CheckCircle size={16} style={{ color: '#4caf50' }} />;
            case 'error':
                return <X size={16} style={{ color: '#f44336' }} />;
        }
    };

    const getStatusText = (status: DownloadItem['status']) => {
        switch (status) {
            case 'pending':
                return 'Pending';
            case 'downloading':
                return 'Downloading...';
            case 'completed':
                return 'Completed';
            case 'error':
                return 'Error';
        }
    };

    if (items.length === 0) {
        return (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                <Download size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
                <Typography variant="body1">No downloads yet</Typography>
                <Typography variant="body2">Add some links above to get started</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ maxHeight: 384, overflowY: 'auto' }}>
            <List sx={{ p: 0 }}>
                {items.map((item) => (
                    <ListItem key={item.id} sx={{ p: 0, mb: 1.5 }}>
                        <Paper
                            sx={{
                                width: '100%',
                                p: 2,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.5,
                            }}
                        >
                            <Box sx={{ flexShrink: 0 }}>
                                {getStatusIcon(item.status)}
                            </Box>

                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography
                                    variant="body1"
                                    sx={{
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {item.title || item.url}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {getStatusText(item.status)}
                                    {item.status === 'downloading' && item.progress && (
                                        <span> ({item.progress}%)</span>
                                    )}
                                </Typography>
                                {item.status === 'downloading' && item.progress !== undefined && (
                                    <LinearProgress
                                        variant="determinate"
                                        value={item.progress}
                                        sx={{ mt: 1 }}
                                    />
                                )}
                            </Box>

                            <IconButton
                                onClick={() => onRemove(item.id)}
                                size="small"
                                sx={{
                                    color: 'text.secondary',
                                    '&:hover': {
                                        color: 'error.main',
                                    },
                                }}
                            >
                                <X size={16} />
                            </IconButton>
                        </Paper>
                    </ListItem>
                ))}
            </List>
        </Box>
    );
}
