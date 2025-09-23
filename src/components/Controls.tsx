import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat } from 'lucide-react';
import { Button } from './ui/button';

interface ControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onShuffle: () => void;
  onRepeat: () => void;
  shuffleActive: boolean;
  repeatActive: boolean;
}

export function Controls({
  isPlaying,
  onPlayPause,
  onPrevious,
  onNext,
  onShuffle,
  onRepeat,
  shuffleActive,
  repeatActive,
}: ControlsProps) {
  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Secondary controls */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onShuffle}
          className={shuffleActive ? 'text-primary' : 'text-muted-foreground'}
        >
          <Shuffle size={16} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onRepeat}
          className={repeatActive ? 'text-primary' : 'text-muted-foreground'}
        >
          <Repeat size={16} />
        </Button>
      </div>

      {/* Main controls */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="lg"
          onClick={onPrevious}
          className="text-foreground hover:text-primary"
        >
          <SkipBack size={24} />
        </Button>
        
        <Button
          onClick={onPlayPause}
          size="lg"
          className="w-14 h-14 rounded-full bg-primary hover:bg-primary/90"
        >
          {isPlaying ? (
            <Pause size={24} className="text-primary-foreground" />
          ) : (
            <Play size={24} className="text-primary-foreground ml-1" />
          )}
        </Button>
        
        <Button
          variant="ghost"
          size="lg"
          onClick={onNext}
          className="text-foreground hover:text-primary"
        >
          <SkipForward size={24} />
        </Button>
      </div>
    </div>
  );
}