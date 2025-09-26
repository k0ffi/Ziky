import { useState } from 'react';
import { Plus, Download } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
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
    <div className="space-y-6">
      <div>
        <h2 className="mb-6">Downloads</h2>
        
        {/* Add URL section */}
        <div className="space-y-4 p-6 bg-card border border-border rounded-lg">
          <div className="flex gap-3">
            <Input
              type="url"
              placeholder="Enter audio/video URL..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
            />
            <Button onClick={handleAddToList} disabled={!url.trim()}>
              <Plus size={16} className="mr-2" />
              Add to list
            </Button>
          </div>
          
          {pendingDownloads.length > 0 && (
            <Button 
              onClick={onConfirmDownloads}
              className="w-full"
              variant="default"
            >
              <Download size={16} className="mr-2" />
              Confirm download ({pendingDownloads.length} items)
            </Button>
          )}
        </div>
      </div>

      {/* Download list */}
      <div>
        <h3 className="mb-4">Download List</h3>
        <DownloadList
          items={downloads}
          onRemove={onRemoveDownload}
        />
      </div>
    </div>
  );
}