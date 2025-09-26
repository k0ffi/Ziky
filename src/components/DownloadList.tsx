import { Download, X, CheckCircle, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';

export type DownloadItem = {
    id: string;
    url: string;
    title?: string;
    status: "pending" | "downloading" | "completed" | "failed" | "error";
    progress: number;
};


interface DownloadListProps {
  items: DownloadItem[];
  onRemove: (id: string) => void;
}

export function DownloadList({ items, onRemove }: DownloadListProps) {
  const getStatusIcon = (status: DownloadItem['status']) => {
    switch (status) {
      case 'pending':
        return <Clock size={16} className="text-muted-foreground" />;
      case 'downloading':
        return <Download size={16} className="text-blue-500" />;
      case 'completed':
        return <CheckCircle size={16} className="text-green-500" />;
      case 'error':
        return <X size={16} className="text-destructive" />;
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
      <div className="text-center py-8 text-muted-foreground">
        <Download size={48} className="mx-auto mb-4 opacity-50" />
        <p>No downloads yet</p>
        <p className="text-sm">Add some links above to get started</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-96">
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 p-4 bg-card border border-border rounded-lg"
          >
            <div className="flex-shrink-0">
              {getStatusIcon(item.status)}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="truncate">
                {item.title || item.url}
              </div>
              <div className="text-sm text-muted-foreground">
                {getStatusText(item.status)}
                {item.status === 'downloading' && item.progress && (
                  <span className="ml-2">({item.progress}%)</span>
                )}
              </div>
              {item.status === 'downloading' && item.progress && (
                <div className="mt-2 w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              )}
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRemove(item.id)}
              className="text-muted-foreground hover:text-destructive"
            >
              <X size={16} />
            </Button>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}