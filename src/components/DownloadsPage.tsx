import { useState } from 'react';
import { Box, Typography, Button, TextField, Paper } from '@mui/material';
import { Plus, Download } from 'lucide-react';
import { DownloadList, type DownloadItem } from './DownloadList';

interface DownloadsPageProps {
    downloads: DownloadItem[];
    onAddDownload: (url: string) => void;
    onRemoveDownload: (id: string) => void;
    onConfirmDownloads: () => void;
}

export function DownloadsPage({
                                  downloads,
                                  onAddDownload,
                                  onRemoveDownload,
                                  onConfirmDownloads,
                              }: DownloadsPageProps) {
    const [url, setUrl] = useState('');

    const handleAddToList = () => {
        if (url.trim()) {
            onAddDownload(url.trim());
            setUrl('');
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleAddToList();
        }
    };

    const pendingDownloads = downloads.filter(item => item.status === 'pending');

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
                <Typography variant="h2" sx={{ mb: 3 }}>
                    Downloads
                </Typography>

                {/* Add URL section */}
                <Paper sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', gap: 1.5, mb: pendingDownloads.length > 0 ? 2 : 0 }}>
                        <TextField
                            type="url"
                            placeholder="Enter audio/video URL..."
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            onKeyPress={handleKeyPress}
                            fullWidth
                            variant="outlined"
                        />
                        <Button
                            onClick={handleAddToList}
                            disabled={!url.trim()}
                            variant="contained"
                            startIcon={<Plus size={16} />}
                            sx={{ whiteSpace: 'nowrap' }}
                        >
                            Add to list
                        </Button>
                    </Box>

                    {pendingDownloads.length > 0 && (
                        <Button
                            onClick={onConfirmDownloads}
                            fullWidth
                            variant="contained"
                            startIcon={<Download size={16} />}
                        >
                            Confirm download ({pendingDownloads.length} items)
                        </Button>
                    )}
                </Paper>
            </Box>

            {/* Download list */}
            <Box>
                <Typography variant="h3" sx={{ mb: 2 }}>
                    Download List
                </Typography>
                <DownloadList
                    items={downloads}
                    onRemove={onRemoveDownload}
                />
            </Box>
        </Box>
    );
}
