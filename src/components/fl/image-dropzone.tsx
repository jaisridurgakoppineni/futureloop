import { ImagePlus, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  /** URL or object URL of the current photo, if any. */
  preview: string | null;
  onSelect: (file: File) => void;
  onRemove: () => void;
  error?: string | undefined;
  compact?: boolean;
}

export function ImageDropzone({ preview, onSelect, onRemove, error, compact }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const accept = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLocalError("Please choose an image file (JPG, PNG or WebP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setLocalError("That photo is larger than 10 MB. Please choose a smaller one.");
      return;
    }
    setLocalError(null);
    onSelect(file);
  };

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          accept(e.dataTransfer.files[0]);
        }}
        className={cn(
          "relative flex flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed text-center transition-colors",
          compact ? "min-h-44" : "min-h-64",
          dragging ? "border-primary bg-leaf" : "border-input bg-surface",
        )}
      >
        {preview ? (
          <img src={preview} alt="Selected product" className={cn("w-full object-contain", compact ? "max-h-56" : "max-h-80")} />
        ) : (
          <div className="px-6 py-8">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-leaf text-leaf-foreground">
              <ImagePlus className="size-6" />
            </span>
            <p className="mt-3 text-sm font-medium">Drag and drop a product photo here</p>
            <p className="mt-1 text-xs text-muted-foreground">or browse from your device · JPG, PNG or WebP, up to 10 MB</p>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label="Product photo"
        onChange={(e) => {
          accept(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
          <Upload /> {preview ? "Replace Image" : "Upload Image"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onRemove} disabled={!preview}>
          <Trash2 /> Remove Image
        </Button>
      </div>
      {(localError ?? error) ? (
        <p className="mt-2 text-xs font-medium text-destructive" role="alert">
          {localError ?? error}
        </p>
      ) : null}
    </div>
  );
}
