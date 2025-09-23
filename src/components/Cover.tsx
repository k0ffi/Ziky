import { ImageWithFallback } from './figma/ImageWithFallback';

interface CoverProps {
  image?: string;
  title: string;
  artist: string;
}

export function Cover({ image, title, artist }: CoverProps) {
  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="w-64 h-64 bg-muted rounded-lg overflow-hidden shadow-lg">
        {image ? (
          <ImageWithFallback
            src={image}
            alt={`${title} by ${artist}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted-foreground/20">
            <div className="text-muted-foreground text-center">
              <div className="text-4xl mb-2">♪</div>
              <div className="text-sm">No Cover</div>
            </div>
          </div>
        )}
      </div>
      
      <div className="text-center space-y-1">
        <h2 className="text-foreground">{title}</h2>
        <p className="text-muted-foreground">{artist}</p>
      </div>
    </div>
  );
}