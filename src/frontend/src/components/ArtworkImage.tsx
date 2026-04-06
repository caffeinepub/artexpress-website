import { Palette } from "lucide-react";
import { useImageUrl } from "../utils/storageUtils";

interface ArtworkImageProps {
  imageKey: string;
  alt: string;
  className?: string;
}

export function ArtworkImage({
  imageKey,
  alt,
  className = "",
}: ArtworkImageProps) {
  const url = useImageUrl(imageKey);

  if (!imageKey || !url) {
    return (
      <div
        className={`bg-surface-3 border border-gold/20 flex items-center justify-center ${className}`}
      >
        <div className="text-center">
          <Palette className="w-8 h-8 text-gold/30 mx-auto mb-1" />
          <span className="text-xs text-muted-foreground">No Image</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={alt}
      className={`object-cover ${className}`}
      loading="lazy"
    />
  );
}
