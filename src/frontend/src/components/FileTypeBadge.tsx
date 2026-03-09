import { getFileTypeInfo } from "../utils/fileTypes";

interface FileTypeBadgeProps {
  fileType: string;
  showIcon?: boolean;
  className?: string;
}

export default function FileTypeBadge({
  fileType,
  showIcon = true,
  className = "",
}: FileTypeBadgeProps) {
  const info = getFileTypeInfo(fileType);
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium font-mono-code ${info.badgeClass} ${className}`}
    >
      {showIcon && <span className="text-xs">{info.icon}</span>}
      {info.label}
    </span>
  );
}
