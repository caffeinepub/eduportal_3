import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Download,
  ExternalLink,
  File,
  FileAudio,
  FileText,
  FileVideo,
  Image,
  X,
} from "lucide-react";
import type { ContentItem } from "../backend.d";

interface ContentViewerModalProps {
  item: ContentItem | null;
  onClose: () => void;
}

function getFileCategory(
  fileType: string,
): "video" | "audio" | "image" | "pdf" | "other" {
  const ft = fileType.toLowerCase();
  const videoExts = ["mp4", "mkv", "avi", "mov", "webm", "ogg", "m4v", "flv"];
  const audioExts = ["mp3", "wav", "ogg", "m4a", "aac", "flac", "wma"];
  const imageExts = [
    "jpg",
    "jpeg",
    "png",
    "gif",
    "webp",
    "svg",
    "bmp",
    "ico",
    "avif",
  ];

  if (ft.startsWith("video/") || videoExts.some((e) => ft.includes(e))) {
    return "video";
  }
  if (ft.startsWith("audio/") || audioExts.some((e) => ft.includes(e))) {
    return "audio";
  }
  if (ft.startsWith("image/") || imageExts.some((e) => ft.includes(e))) {
    return "image";
  }
  if (ft === "application/pdf" || ft === "pdf" || ft.includes("pdf")) {
    return "pdf";
  }
  return "other";
}

function getCategoryIcon(category: ReturnType<typeof getFileCategory>) {
  switch (category) {
    case "video":
      return <FileVideo className="w-4 h-4" />;
    case "audio":
      return <FileAudio className="w-4 h-4" />;
    case "image":
      return <Image className="w-4 h-4" />;
    case "pdf":
      return <FileText className="w-4 h-4" />;
    default:
      return <File className="w-4 h-4" />;
  }
}

function getCategoryLabel(category: ReturnType<typeof getFileCategory>) {
  switch (category) {
    case "video":
      return "Video";
    case "audio":
      return "Audio";
    case "image":
      return "Image";
    case "pdf":
      return "PDF";
    default:
      return "File";
  }
}

export default function ContentViewerModal({
  item,
  onClose,
}: ContentViewerModalProps) {
  if (!item) return null;

  const url = item.file.getDirectURL();
  const category = getFileCategory(item.fileType);

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = url;
    a.download = item.title || "download";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const renderMediaPlayer = () => {
    switch (category) {
      case "video":
        return (
          <div className="w-full bg-black rounded-lg overflow-hidden">
            <video
              controls
              className="w-full max-h-[60vh]"
              src={url}
              controlsList="nodownload"
              playsInline
              preload="metadata"
            >
              {/* biome-ignore lint/a11y/useMediaCaption: captions not available for user-uploaded content */}
              <track kind="captions" />
              <p className="text-muted-foreground text-sm p-4">
                Your browser does not support the video player.
              </p>
            </video>
          </div>
        );

      case "audio":
        return (
          <div className="w-full bg-card/50 rounded-lg border border-border p-6 flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center">
              <FileAudio className="w-10 h-10 text-primary" />
            </div>
            <p className="font-display font-semibold text-base text-center">
              {item.title}
            </p>
            {/* biome-ignore lint/a11y/useMediaCaption: captions not available for user-uploaded content */}
            <audio controls className="w-full" src={url} preload="metadata">
              <p className="text-muted-foreground text-sm">
                Your browser does not support the audio player.
              </p>
            </audio>
          </div>
        );

      case "image":
        return (
          <div className="w-full flex items-center justify-center bg-muted/20 rounded-lg overflow-hidden min-h-[200px]">
            <img
              src={url}
              alt={item.title}
              className="w-full max-h-[60vh] object-contain rounded-lg"
            />
          </div>
        );

      case "pdf":
        return (
          <div className="w-full rounded-lg overflow-hidden border border-border">
            <iframe
              src={`${url}#toolbar=1`}
              className="w-full h-[65vh]"
              title={item.title}
            />
          </div>
        );

      default:
        return (
          <div className="w-full bg-card/50 rounded-lg border border-border p-10 flex flex-col items-center gap-4 text-center">
            <div className="w-20 h-20 rounded-2xl bg-muted/50 border border-border flex items-center justify-center">
              <File className="w-10 h-10 text-muted-foreground" />
            </div>
            <div>
              <p className="font-display font-semibold text-base mb-1">
                {item.title}
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                This file type cannot be previewed in the browser.
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                data-ocid="content.viewer.download.button"
                onClick={handleDownload}
                className="bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 font-display"
                variant="outline"
              >
                <Download className="w-4 h-4 mr-2" />
                Download File
              </Button>
              <Button
                variant="ghost"
                onClick={() =>
                  window.open(url, "_blank", "noopener,noreferrer")
                }
                className="text-muted-foreground hover:text-foreground"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Open in new tab
              </Button>
            </div>
          </div>
        );
    }
  };

  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-4xl w-full mx-2 sm:mx-4 max-h-[95vh] overflow-y-auto p-0"
        data-ocid="content.viewer.dialog"
      >
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <div className="flex items-start justify-between gap-4 pr-8">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <Badge
                  variant="secondary"
                  className="text-xs flex items-center gap-1"
                >
                  {getCategoryIcon(category)}
                  {getCategoryLabel(category)}
                </Badge>
                {item.fileType && (
                  <span className="text-xs text-muted-foreground font-mono">
                    {item.fileType}
                  </span>
                )}
              </div>
              <DialogTitle className="font-display font-bold text-lg leading-tight truncate">
                {item.title}
              </DialogTitle>
              {item.description && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {item.description}
                </p>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              data-ocid="content.viewer.close.button"
              onClick={onClose}
              className="h-8 w-8 flex-shrink-0 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* Media area */}
        <div className="px-6 py-4">{renderMediaPlayer()}</div>

        {/* Footer with download */}
        {category !== "other" && (
          <div className="px-6 pb-6 flex items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-xs text-muted-foreground">{item.title}</p>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  window.open(url, "_blank", "noopener,noreferrer")
                }
                className="text-muted-foreground hover:text-foreground text-xs"
              >
                <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                Open in new tab
              </Button>
              <Button
                size="sm"
                data-ocid="content.viewer.download.button"
                onClick={handleDownload}
                className="bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 text-xs"
                variant="outline"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Download
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
