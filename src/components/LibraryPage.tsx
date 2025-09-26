import { Play, Music } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import type {Track} from './Playlist';

interface LibraryPageProps {
  tracks: Track[];
  currentTrack: Track | null;
  onTrackSelect: (track: Track) => void;
}

export function LibraryPage({ tracks, currentTrack, onTrackSelect }: LibraryPageProps) {
  if (tracks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <Music size={64} className="text-muted-foreground mb-4" />
        <h3 className="mb-2 text-muted-foreground">Your library is empty</h3>
        <p className="text-sm text-muted-foreground">
          Download some tracks to see them here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-2">Library</h2>
        <p className="text-muted-foreground text-sm">
          {tracks.length} track{tracks.length !== 1 ? 's' : ''}
        </p>
      </div>

      <ScrollArea className="h-[calc(100vh-12rem)]">
        <div className="space-y-1">
          {tracks.map((track, index) => {
            const isCurrentTrack = currentTrack?.id === track.id;
            return (
              <div
                key={track.id}
                onClick={() => onTrackSelect(track)}
                className={`flex items-center gap-4 p-3 rounded-lg cursor-pointer transition-colors group ${
                  isCurrentTrack
                    ? 'bg-accent text-accent-foreground'
                    : 'hover:bg-muted'
                }`}
              >
                {/* Track number / Play icon */}
                <div className="w-8 text-center flex-shrink-0">
                  <span className={`text-sm ${isCurrentTrack ? 'text-primary' : 'text-muted-foreground'} group-hover:hidden`}>
                    {index + 1}
                  </span>
                  <Play 
                    size={16} 
                    className={`hidden group-hover:block ${isCurrentTrack ? 'text-primary' : 'text-foreground'}`} 
                  />
                </div>

                {/* Track info */}
                <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div className="min-w-0">
                    <div className={`truncate ${isCurrentTrack ? 'text-primary' : 'text-foreground'}`}>
                      {track.title}
                    </div>
                    <div className="text-sm text-muted-foreground truncate">
                      {track.artist}
                    </div>
                  </div>
                  
                  {/* Duration */}
                  <div className="text-sm text-muted-foreground text-right">
                    {track.duration}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}