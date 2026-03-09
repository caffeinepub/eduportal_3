import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useLocation } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Download,
  Eye,
  FileText,
  Play,
  Search,
} from "lucide-react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { useState } from "react";
import type { ContentItem } from "../backend.d";
import ContentViewerModal from "../components/ContentViewerModal";
import FileTypeBadge from "../components/FileTypeBadge";
import { ContentItemSkeleton } from "../components/LoadingSkeleton";
import { useAllSubjects, useContentBySubject } from "../hooks/useQueries";
import { formatDate } from "../utils/fileTypes";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] },
  },
};

function isPlayableMedia(fileType: string): boolean {
  const ft = fileType.toLowerCase();
  return (
    ft.startsWith("video/") ||
    ft.startsWith("audio/") ||
    ["mp4", "mkv", "avi", "mov", "webm", "mp3", "wav", "ogg", "m4a"].some((e) =>
      ft.includes(e),
    )
  );
}

export default function SubjectPage() {
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [viewingItem, setViewingItem] = useState<ContentItem | null>(null);

  // Extract subjectId from path: /subject/123 → "123"
  const pathParts = location.pathname.split("/");
  const subjectIdStr = pathParts[pathParts.length - 1];
  const id = subjectIdStr ? BigInt(subjectIdStr) : null;

  const { data: allSubjects } = useAllSubjects();
  const { data: contentItems, isLoading, isError } = useContentBySubject(id);

  const subject = allSubjects?.find((s) => s.id === id);
  const classLevel = subject?.classLevel ?? "9";

  const filtered =
    contentItems?.filter((item: ContentItem) => {
      const q = search.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.fileType.toLowerCase().includes(q)
      );
    }) ?? [];

  const handleDownload = (item: ContentItem) => {
    const url = item.file.getDirectURL();
    const a = document.createElement("a");
    a.href = url;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <main className="flex-1 pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6"
        >
          <Link
            to="/class/$classLevel"
            params={{ classLevel }}
            data-ocid="subject.back.link"
          >
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground -ml-2"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Back to Class {classLevel}
            </Button>
          </Link>
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0 glow-cyan">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
            <div>
              <div className="font-mono-code text-xs font-bold text-primary uppercase tracking-widest mb-1">
                Class {classLevel} — Subject
              </div>
              <h1 className="font-display font-black text-3xl sm:text-4xl">
                {subject?.name ?? "Subject Content"}
              </h1>
              {subject?.description && (
                <p className="text-muted-foreground mt-1.5 max-w-lg">
                  {subject.description}
                </p>
              )}
            </div>
          </div>

          {contentItems && contentItems.length > 0 && (
            <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
              <FileText className="w-4 h-4" />
              <span>
                {contentItems.length} content item
                {contentItems.length !== 1 ? "s" : ""}
              </span>
            </div>
          )}
        </motion.div>

        {/* Search */}
        {(contentItems ?? []).length > 3 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mb-6 relative"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-ocid="subject.search_input"
              placeholder="Search content..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-muted/30 border-border focus:border-primary/50"
            />
          </motion.div>
        )}

        {/* Error */}
        {isError && (
          <Alert
            className="mb-6 border-destructive/40 bg-destructive/10"
            data-ocid="subject.error_state"
          >
            <AlertDescription className="text-destructive">
              Failed to load content items. Please try again.
            </AlertDescription>
          </Alert>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="space-y-4" data-ocid="content.loading_state">
            {[1, 2, 3].map((i) => (
              <ContentItemSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Empty */}
        {!isLoading && !isError && filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            data-ocid="content.empty_state"
            className="rounded-xl border border-border bg-card p-12 text-center"
          >
            <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-display font-semibold text-lg mb-2">
              {search ? "No results found" : "No content yet"}
            </p>
            <p className="text-muted-foreground text-sm">
              {search
                ? `No content matches "${search}". Try different keywords.`
                : "Content for this subject hasn't been uploaded yet. Check back soon!"}
            </p>
            {search && (
              <Button
                variant="ghost"
                size="sm"
                data-ocid="subject.clear_search.button"
                onClick={() => setSearch("")}
                className="mt-4 text-primary"
              >
                Clear search
              </Button>
            )}
          </motion.div>
        )}

        {/* Content list */}
        {!isLoading && filtered.length > 0 && (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="space-y-4"
          >
            {filtered.map((item: ContentItem, idx: number) => (
              <motion.div
                key={item.id.toString()}
                variants={fadeUp}
                data-ocid={`content.item.${idx + 1}`}
                className="rounded-xl border border-border bg-card p-5 hover:border-primary/40 transition-colors group"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div>
                        <h3 className="font-display font-semibold text-base group-hover:text-primary transition-colors">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mt-3 ml-11">
                      <FileTypeBadge fileType={item.fileType} />
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        {formatDate(item.uploadedAt)}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 sm:flex-col sm:items-end flex-shrink-0">
                    <Button
                      size="sm"
                      data-ocid={`content.open.button.${idx + 1}`}
                      onClick={() => setViewingItem(item)}
                      className="bg-primary/15 text-primary border border-primary/30 hover:bg-primary/25 font-display text-xs"
                      variant="outline"
                    >
                      {isPlayableMedia(item.fileType) ? (
                        <Play className="w-3.5 h-3.5 mr-1.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5 mr-1.5" />
                      )}
                      Open
                    </Button>
                    <Button
                      size="sm"
                      data-ocid={`content.download.button.${idx + 1}`}
                      onClick={() => handleDownload(item)}
                      variant="ghost"
                      className="text-muted-foreground hover:text-foreground text-xs"
                    >
                      <Download className="w-3.5 h-3.5 mr-1.5" />
                      Download
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Content Viewer Modal */}
      <ContentViewerModal
        item={viewingItem}
        onClose={() => setViewingItem(null)}
      />
    </main>
  );
}
