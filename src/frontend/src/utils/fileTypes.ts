export interface FileTypeInfo {
  label: string;
  badgeClass: string;
  icon: string;
}

const FILE_TYPE_MAP: Record<string, FileTypeInfo> = {
  // PDF
  pdf: { label: "PDF", badgeClass: "badge-pdf", icon: "📄" },

  // Video
  mp4: { label: "Video", badgeClass: "badge-video", icon: "🎬" },
  webm: { label: "Video", badgeClass: "badge-video", icon: "🎬" },
  mov: { label: "Video", badgeClass: "badge-video", icon: "🎬" },
  avi: { label: "Video", badgeClass: "badge-video", icon: "🎬" },
  mkv: { label: "Video", badgeClass: "badge-video", icon: "🎬" },
  "video/mp4": { label: "Video", badgeClass: "badge-video", icon: "🎬" },
  "video/webm": { label: "Video", badgeClass: "badge-video", icon: "🎬" },

  // Audio
  mp3: { label: "Audio", badgeClass: "badge-audio", icon: "🎵" },
  wav: { label: "Audio", badgeClass: "badge-audio", icon: "🎵" },
  ogg: { label: "Audio", badgeClass: "badge-audio", icon: "🎵" },
  m4a: { label: "Audio", badgeClass: "badge-audio", icon: "🎵" },
  "audio/mpeg": { label: "Audio", badgeClass: "badge-audio", icon: "🎵" },
  "audio/wav": { label: "Audio", badgeClass: "badge-audio", icon: "🎵" },

  // Image
  png: { label: "Image", badgeClass: "badge-image", icon: "🖼️" },
  jpg: { label: "Image", badgeClass: "badge-image", icon: "🖼️" },
  jpeg: { label: "Image", badgeClass: "badge-image", icon: "🖼️" },
  gif: { label: "Image", badgeClass: "badge-image", icon: "🖼️" },
  svg: { label: "Image", badgeClass: "badge-image", icon: "🖼️" },
  webp: { label: "Image", badgeClass: "badge-image", icon: "🖼️" },
  "image/png": { label: "Image", badgeClass: "badge-image", icon: "🖼️" },
  "image/jpeg": { label: "Image", badgeClass: "badge-image", icon: "🖼️" },

  // Documents
  doc: { label: "Document", badgeClass: "badge-doc", icon: "📝" },
  docx: { label: "Document", badgeClass: "badge-doc", icon: "📝" },
  ppt: { label: "Slides", badgeClass: "badge-doc", icon: "📊" },
  pptx: { label: "Slides", badgeClass: "badge-doc", icon: "📊" },
  xls: { label: "Spreadsheet", badgeClass: "badge-doc", icon: "📊" },
  xlsx: { label: "Spreadsheet", badgeClass: "badge-doc", icon: "📊" },
  txt: { label: "Text", badgeClass: "badge-doc", icon: "📝" },
  "application/pdf": { label: "PDF", badgeClass: "badge-pdf", icon: "📄" },
  "application/msword": {
    label: "Document",
    badgeClass: "badge-doc",
    icon: "📝",
  },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
    label: "Document",
    badgeClass: "badge-doc",
    icon: "📝",
  },
  "application/vnd.ms-powerpoint": {
    label: "Slides",
    badgeClass: "badge-doc",
    icon: "📊",
  },
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": {
    label: "Slides",
    badgeClass: "badge-doc",
    icon: "📊",
  },
};

export function getFileTypeInfo(fileType: string): FileTypeInfo {
  const lower = fileType.toLowerCase().trim();
  // Try exact match first
  if (FILE_TYPE_MAP[lower]) return FILE_TYPE_MAP[lower];
  // Try extension extraction from mime type
  const parts = lower.split("/");
  if (parts.length > 1 && FILE_TYPE_MAP[parts[1]])
    return FILE_TYPE_MAP[parts[1]];
  // Try dot extension
  const ext = lower.split(".").pop();
  if (ext && FILE_TYPE_MAP[ext]) return FILE_TYPE_MAP[ext];
  return { label: "File", badgeClass: "badge-other", icon: "📁" };
}

export function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
