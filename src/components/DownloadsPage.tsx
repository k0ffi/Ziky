import { useState } from 'react';
import {
    Box,
    Typography,
    Button,
    TextField,
    Paper,
    CircularProgress,
} from '@mui/material';
import { Plus, Download, Search } from 'lucide-react';
import { DownloadList, type DownloadItem } from './DownloadList';
import { MiniSearchCard } from './MiniSearchCard';
import { searchYouTube } from '../api/youtubeSearch';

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
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState<
        { videoId: string; title: string; artist: string; thumbnail: string }[]
    >([]);
    const [loading, setLoading] = useState(false);

    // ➕ Ajout manuel d'une URL
    const handleAddToList = () => {
        const cleanUrl = url.trim();
        if (!cleanUrl) return;
        onAddDownload(cleanUrl);
        setUrl('');
    };

    // 🔍 Recherche YouTube
    const handleSearch = async () => {
        const cleanQuery = searchQuery.trim();
        if (!cleanQuery) return;

        // reset UI avant chaque nouvelle recherche
        setResults([]);
        setLoading(true);

        try {
            const data = await searchYouTube(cleanQuery);
            setResults(data);
        } catch (err) {
            console.error('❌ Search error:', err);
        } finally {
            setLoading(false);
        }
    };

    const pendingDownloads = downloads.filter((item) => item.status === 'pending');

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h2" sx={{ mb: 2 }}>
                Downloads
            </Typography>

            {/* 🔍 Barre de recherche YouTube */}
            <Paper sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                    <TextField
                        placeholder="Search YouTube…"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !loading) handleSearch();
                        }}
                        fullWidth
                    />
                    <Button
                        onClick={handleSearch}
                        variant="contained"
                        startIcon={<Search size={16} />}
                        disabled={loading || !searchQuery.trim()}
                    >
                        {loading ? 'Searching…' : 'Search'}
                    </Button>
                </Box>

                {loading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                        <CircularProgress size={24} />
                    </Box>
                )}

                {results.length > 0 && (
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1.5,
                            mt: 2,
                            maxHeight: 400,
                            overflowY: 'auto',
                            pr: 1, // espace pour éviter que la barre masque le contenu
                            '&::-webkit-scrollbar': {
                                width: '6px',
                            },
                            '&::-webkit-scrollbar-thumb': {
                                backgroundColor: 'rgba(187,134,252,0.4)',
                                borderRadius: '4px',
                            },
                            '&::-webkit-scrollbar-thumb:hover': {
                                backgroundColor: 'rgba(187,134,252,0.6)',
                            },
                            '&::-webkit-scrollbar-track': {
                                background: 'transparent',
                            },
                        }}
                    >
                        {results.map((video) => (
                            <MiniSearchCard
                                key={video.videoId}
                                title={video.title}
                                artist={video.artist}
                                thumbnail={video.thumbnail}
                                onClick={() =>
                                    onAddDownload(`https://www.youtube.com/watch?v=${video.videoId}`)
                                }
                            />
                        ))}
                    </Box>
                )}

            </Paper>

            {/* 🖇️ Ajout manuel */}
            <Paper sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', gap: 1.5, mb: pendingDownloads.length > 0 ? 2 : 0 }}>
                    <TextField
                        type="url"
                        placeholder="Enter audio/video URL..."
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddToList();
                        }}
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

            {/* 📥 Liste des téléchargements */}
            <Box>
                <Typography variant="h3" sx={{ mb: 2 }}>
                    Download List
                </Typography>
                <DownloadList items={downloads} onRemove={onRemoveDownload} />
            </Box>
        </Box>
    );
}

