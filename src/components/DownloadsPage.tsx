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
    const [input, setInput] = useState('');
    const [results, setResults] = useState<
        { videoId: string; title: string; artist: string; thumbnail: string }[]
    >([]);
    const [loading, setLoading] = useState(false);

    const handleUnifiedInput = async () => {
        const clean = input.trim();
        if (!clean) return;

        // Si c'est un lien -> ajout direct
        if (clean.startsWith('http')) {
            onAddDownload(clean);
            setInput('');
            return;
        }

        // Sinon -> recherche YouTube
        setResults([]);
        setLoading(true);
        try {
            const data = await searchYouTube(clean);
            setResults(data);
        } finally {
            setLoading(false);
        }
    };

    const pending = downloads.filter((d) => d.status === 'pending');

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h2" sx={{ mb: 2 }}>
                Downloads
            </Typography>

            {/* ✅ Barre universelle */}
            <Paper
                sx={{
                    p: 3,
                    display: "flex",
                    gap: 1.5,
                    background: "rgba(0,0,0,0.25)",
                    backdropFilter: "blur(6px)",
                    borderRadius: 2,
                    border: "1px solid rgba(255,255,255,0.1)"
                }}
            >
                <TextField
                    placeholder="Paste link or search YouTube…"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !loading) handleUnifiedInput();
                    }}
                    fullWidth
                />

                <Button
                    onClick={handleUnifiedInput}
                    variant="contained"
                    startIcon={
                        input.startsWith('http') ? <Plus size={16} /> : <Search size={16} />
                    }
                    disabled={loading || !input.trim()}
                >
                    {input.startsWith('http')
                        ? 'Add'
                        : loading ? 'Searching…' : 'Search'}
                </Button>
            </Paper>

            {/* ✅ Résultats recherche */}
            {loading && (
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <CircularProgress size={26} />
                </Box>
            )}

            {results.length > 0 && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {results.map((v) => (
                        <MiniSearchCard
                            key={v.videoId}
                            title={v.title}
                            artist={v.artist}
                            thumbnail={v.thumbnail}
                            onClick={() => {
                                onAddDownload(`https://www.youtube.com/watch?v=${v.videoId}`);
                                setInput('');
                            }}
                        />
                    ))}
                </Box>
            )}

            {/* ✅ Liste des téléchargements */}
            <Box>
                <Typography variant="h3" sx={{ mb: 2 }}>
                    Download List
                </Typography>
                <DownloadList items={downloads} onRemove={onRemoveDownload} />
            </Box>

            {/* ✅ Bouton final */}
            {pending.length > 0 && (
                <Button
                    onClick={onConfirmDownloads}
                    fullWidth
                    variant="contained"
                    startIcon={<Download size={16} />}
                >
                    Confirm download ({pending.length})
                </Button>
            )}
        </Box>
    );
}
