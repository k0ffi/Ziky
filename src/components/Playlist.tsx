import { Play, Pause } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  cover?: string;
  src?: string;
}

interface PlaylistProps {
  tracks: Track[];
  currentTrack: Track | null;
  isPlaying: boolean;
  onTrackSelect: (track: Track) => void;
}

export function Playlist({ tracks, currentTrack, isPlaying, onTrackSelect }: PlaylistProps) {
  return (
    <div className="w-full">
      <h3 className="mb-4 text-foreground">Now Playing</h3>
      <ScrollArea className="h-80">
        <div className="space-y-2">
          {tracks.map((track) => {
            const isCurrentTrack = currentTrack?.id === track.id;
            return (
              <div
                key={track.id}
                onClick={() => onTrackSelect(track)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                  isCurrentTrack
                    ? 'bg-accent text-accent-foreground'
                    : 'hover:bg-muted'
                }`}
              >
                <div className="w-10 h-10 bg-muted rounded flex items-center justify-center flex-shrink-0">
                  {isCurrentTrack && isPlaying ? (
                    <Pause size={16} className="text-primary" />
                  ) : (
                    <Play size={16} className="text-muted-foreground" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="truncate">{track.title}</div>
                  <div className="text-sm text-muted-foreground truncate">{track.artist}</div>
                </div>
                
                <div className="text-sm text-muted-foreground">
                  {track.duration}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}