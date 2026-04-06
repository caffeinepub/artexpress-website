import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Image as ImageIcon, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { uploadImageFile } from "../utils/storageUtils";

interface ImageUploadProps {
  value: string;
  onChange: (key: string) => void;
  label?: string;
}

export function ImageUpload({
  value,
  onChange,
  label = "Upload Image",
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { identity } = useInternetIdentity();

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }
    setUploading(true);
    setError(null);
    setProgress(0);
    try {
      const key = await uploadImageFile(file, identity, setProgress);
      onChange(key);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        className="w-full border border-dashed border-gold/40 rounded bg-surface-1 p-4 text-center hover:border-gold/60 transition-colors cursor-pointer"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        onKeyDown={handleKeyDown}
        data-ocid="artwork.dropzone"
      >
        {value ? (
          <div className="flex items-center gap-2 justify-center">
            <ImageIcon className="w-4 h-4 text-gold" />
            <span className="text-xs text-muted-foreground truncate max-w-[200px]">
              {value.slice(0, 20)}...
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="text-muted-foreground hover:text-destructive"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            <Upload className="w-6 h-6 text-gold/50 mx-auto" />
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        )}
      </button>
      {uploading && (
        <div className="space-y-1" data-ocid="artwork.loading_state">
          <Progress value={progress} className="h-1" />
          <p className="text-xs text-muted-foreground text-center">
            {progress}%
          </p>
        </div>
      )}
      {error && (
        <p className="text-xs text-destructive" data-ocid="artwork.error_state">
          {error}
        </p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
        data-ocid="artwork.upload_button"
      />
    </div>
  );
}
