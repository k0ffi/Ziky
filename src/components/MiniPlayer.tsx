import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { Button } from './ui/button';
import type {Track} from './Playlist';

interface MiniPlayerProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export function MiniPlayer({
  currentTrack,
  isPlaying,
  onPlayPause,
  onPrevious,
  onNext,
}: MiniPlayerProps) {
  if (!currentTrack) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4 shadow-lg">
      <div className="flex items-center gap-4 max-w-screen-xl mx-auto">
        {/* Track info */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-12 h-12 bg-muted rounded flex items-center justify-center flex-shrink-0">
            {currentTrack.cover ? (
              <img 
                src={currentTrack.cover} 
                alt={currentTrack.title}
                className="w-full h-full object-cover rounded"
              />
            ) : (
              <span className="text-muted-foreground">♪</span>
            )}
          </div>
          
          <div className="min-w-0 flex-1">
            <div className="truncate">{currentTrack.title}</div>
            <div className="text-sm text-muted-foreground truncate">
              {currentTrack.artist}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onPrevious}
            className="hidden sm:flex"
          >
            <SkipBack size={16} />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={onPlayPause}
            className="w-10 h-10"
          >
            {isPlaying ? (
              <Pause size={18} />
            ) : (
              <Play size={18} className="ml-0.5" />
            )}
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={onNext}
            className="hidden sm:flex"
          >
            <SkipForward size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}