import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Edit2,
  FileText,
  Loader2,
  LogOut,
  Plus,
  Shield,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { ContentItem, Subject } from "../backend.d";
import FileTypeBadge from "../components/FileTypeBadge";
import { useAdminAuth } from "../hooks/useAdminAuth";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useAllSubjects } from "../hooks/useQueries";
import {
  useAddSubject,
  useContentByClass,
  useDeleteContent,
  useDeleteSubject,
  useUpdateContent,
  useUpdateSubject,
  useUploadContent,
} from "../hooks/useQueries";
import { formatDate } from "../utils/fileTypes";

const CLASS_LEVELS = ["9", "10", "11"];
const ONE_GB = 1 * 1024 * 1024 * 1024;

// ── Manage Subjects Tab ──────────────────────────────────────────────────────

function ManageSubjectsTab() {
  const { data: allSubjects, isLoading } = useAllSubjects();
  const addMut = useAddSubject();
  const updateMut = useUpdateSubject();
  const deleteMut = useDeleteSubject();

  const [editSubject, setEditSubject] = useState<Subject | null>(null);
  const [deleteSubject, setDeleteSubject] = useState<Subject | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    name: "",
    classLevel: "9",
    description: "",
  });
  const [editForm, setEditForm] = useState({
    name: "",
    classLevel: "9",
    description: "",
  });

  const handleAdd = async () => {
    if (!addForm.name.trim()) {
      toast.error("Subject name is required");
      return;
    }
    try {
      await addMut.mutateAsync({
        name: addForm.name.trim(),
        classLevel: addForm.classLevel,
        description: addForm.description.trim(),
      });
      toast.success("Subject added successfully");
      setAddOpen(false);
      setAddForm({ name: "", classLevel: "9", description: "" });
    } catch {
      toast.error("Failed to add subject");
    }
  };

  const handleUpdate = async () => {
    if (!editSubject || !editForm.name.trim()) return;
    try {
      await updateMut.mutateAsync({
        id: editSubject.id,
        name: editForm.name.trim(),
        classLevel: editForm.classLevel,
        description: editForm.description.trim(),
      });
      toast.success("Subject updated");
      setEditSubject(null);
    } catch {
      toast.error("Failed to update subject");
    }
  };

  const handleDelete = async () => {
    if (!deleteSubject) return;
    try {
      await deleteMut.mutateAsync(deleteSubject.id);
      toast.success("Subject deleted");
      setDeleteSubject(null);
    } catch {
      toast.error("Failed to delete subject");
    }
  };

  const subjectsByClass = CLASS_LEVELS.reduce(
    (acc, level) => {
      acc[level] = allSubjects?.filter((s) => s.classLevel === level) ?? [];
      return acc;
    },
    {} as Record<string, Subject[]>,
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-xl">Manage Subjects</h2>
          <p className="text-sm text-muted-foreground">
            Add, edit, or remove subjects by class level
          </p>
        </div>
        <Button
          data-ocid="subjects.add.button"
          onClick={() => setAddOpen(true)}
          className="bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 font-display"
          variant="outline"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Add Subject
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-3" data-ocid="subjects.loading_state">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 rounded-xl bg-muted/30 animate-pulse"
            />
          ))}
        </div>
      )}

      {!isLoading &&
        CLASS_LEVELS.map((level) => (
          <div key={level} className="space-y-2">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="font-display font-semibold text-sm text-primary uppercase tracking-wider">
                Class {level}
              </h3>
              <Badge variant="secondary" className="text-xs">
                {subjectsByClass[level].length} subjects
              </Badge>
            </div>

            {subjectsByClass[level].length === 0 ? (
              <div
                data-ocid={`class${level}.subjects.empty_state`}
                className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground"
              >
                No subjects for Class {level} yet. Add one above.
              </div>
            ) : (
              <div className="space-y-2">
                {subjectsByClass[level].map((subject, idx) => (
                  <div
                    key={subject.id.toString()}
                    data-ocid={`subjects.item.${idx + 1}`}
                    className="flex items-center justify-between p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-sm">{subject.name}</p>
                      {subject.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                          {subject.description}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        data-ocid={`subjects.edit.button.${idx + 1}`}
                        className="text-muted-foreground hover:text-foreground h-8 w-8 p-0"
                        onClick={() => {
                          setEditSubject(subject);
                          setEditForm({
                            name: subject.name,
                            classLevel: subject.classLevel,
                            description: subject.description,
                          });
                        }}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        data-ocid={`subjects.delete.button.${idx + 1}`}
                        className="text-muted-foreground hover:text-destructive h-8 w-8 p-0"
                        onClick={() => setDeleteSubject(subject)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

      {/* Add Subject Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="subjects.add.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">Add New Subject</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm">Subject Name *</Label>
              <Input
                data-ocid="subjects.add.name.input"
                value={addForm.name}
                onChange={(e) =>
                  setAddForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Physics"
                className="bg-muted/30 border-border"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Class Level *</Label>
              <Select
                value={addForm.classLevel}
                onValueChange={(v) =>
                  setAddForm((p) => ({ ...p, classLevel: v }))
                }
              >
                <SelectTrigger
                  data-ocid="subjects.add.class.select"
                  className="bg-muted/30 border-border"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CLASS_LEVELS.map((l) => (
                    <SelectItem key={l} value={l}>
                      Class {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Description</Label>
              <Textarea
                data-ocid="subjects.add.description.textarea"
                value={addForm.description}
                onChange={(e) =>
                  setAddForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Brief description of the subject..."
                className="bg-muted/30 border-border resize-none"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              data-ocid="subjects.add.cancel.button"
              onClick={() => setAddOpen(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="subjects.add.submit.button"
              onClick={handleAdd}
              disabled={addMut.isPending}
              className="bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30"
              variant="outline"
            >
              {addMut.isPending ? (
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-1.5" />
              )}
              Add Subject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Subject Dialog */}
      <Dialog
        open={!!editSubject}
        onOpenChange={(o) => !o && setEditSubject(null)}
      >
        <DialogContent
          className="bg-card border-border"
          data-ocid="subjects.edit.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">Edit Subject</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm">Subject Name *</Label>
              <Input
                data-ocid="subjects.edit.name.input"
                value={editForm.name}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, name: e.target.value }))
                }
                className="bg-muted/30 border-border"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Class Level *</Label>
              <Select
                value={editForm.classLevel}
                onValueChange={(v) =>
                  setEditForm((p) => ({ ...p, classLevel: v }))
                }
              >
                <SelectTrigger
                  data-ocid="subjects.edit.class.select"
                  className="bg-muted/30 border-border"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CLASS_LEVELS.map((l) => (
                    <SelectItem key={l} value={l}>
                      Class {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Description</Label>
              <Textarea
                data-ocid="subjects.edit.description.textarea"
                value={editForm.description}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, description: e.target.value }))
                }
                className="bg-muted/30 border-border resize-none"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              data-ocid="subjects.edit.cancel.button"
              onClick={() => setEditSubject(null)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="subjects.edit.save.button"
              onClick={handleUpdate}
              disabled={updateMut.isPending}
              className="bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30"
              variant="outline"
            >
              {updateMut.isPending ? (
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
              ) : null}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={!!deleteSubject}
        onOpenChange={(o) => !o && setDeleteSubject(null)}
      >
        <AlertDialogContent
          className="bg-card border-border"
          data-ocid="subjects.delete.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Delete Subject?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete{" "}
              <strong>{deleteSubject?.name}</strong> and may affect associated
              content.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="subjects.delete.cancel.button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="subjects.delete.confirm.button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMut.isPending ? (
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ── Upload Content Tab ───────────────────────────────────────────────────────

function UploadContentTab() {
  const { data: allSubjects } = useAllSubjects();
  const uploadMut = useUploadContent();

  const [form, setForm] = useState({
    title: "",
    description: "",
    classLevel: "9",
    subjectId: "",
    fileType: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredSubjects =
    allSubjects?.filter((s) => s.classLevel === form.classLevel) ?? [];

  const validateAndSetFile = (f: File | null) => {
    if (!f) {
      setFile(null);
      return;
    }
    if (f.size > ONE_GB) {
      toast.error("File too large. Maximum allowed size is 1GB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setFile(null);
      return;
    }
    setFile(f);
    if (!form.fileType) {
      const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
      setForm((p) => ({ ...p, fileType: f.type || ext }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    validateAndSetFile(e.target.files?.[0] ?? null);
  };

  const handleDrop = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    validateAndSetFile(e.dataTransfer.files?.[0] ?? null);
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!form.subjectId) {
      toast.error("Please select a subject");
      return;
    }
    if (!file) {
      toast.error("Please select a file");
      return;
    }

    setProgress(0);
    setSuccess(false);
    try {
      await uploadMut.mutateAsync({
        title: form.title.trim(),
        description: form.description.trim(),
        file,
        fileType: form.fileType || file.type || "application/octet-stream",
        subjectId: BigInt(form.subjectId),
        classLevel: form.classLevel,
        onProgress: setProgress,
      });
      toast.success("Content uploaded successfully!");
      setSuccess(true);
      setForm({
        title: "",
        description: "",
        classLevel: "9",
        subjectId: "",
        fileType: "",
      });
      setFile(null);
      setProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
      setProgress(null);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="font-display font-bold text-xl">Upload Content</h2>
        <p className="text-sm text-muted-foreground">
          Upload educational materials in any format — PDF, video, audio,
          documents, images
        </p>
      </div>

      {success && (
        <Alert
          className="border-green-500/40 bg-green-500/10"
          data-ocid="upload.success_state"
        >
          <CheckCircle2 className="w-4 h-4 text-green-400" />
          <AlertDescription className="text-green-400">
            Content uploaded successfully! Students can now access it.
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-5 rounded-xl border border-border bg-card p-6">
        {/* Title */}
        <div className="space-y-1.5">
          <Label htmlFor="content-title" className="text-sm font-medium">
            Title *
          </Label>
          <Input
            id="content-title"
            data-ocid="upload.title.input"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Chapter 3 — Laws of Motion"
            className="bg-muted/30 border-border focus:border-primary/50"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <Label htmlFor="content-desc" className="text-sm font-medium">
            Description
          </Label>
          <Textarea
            id="content-desc"
            data-ocid="upload.description.textarea"
            value={form.description}
            onChange={(e) =>
              setForm((p) => ({ ...p, description: e.target.value }))
            }
            placeholder="Brief description of this content..."
            className="bg-muted/30 border-border focus:border-primary/50 resize-none"
            rows={3}
          />
        </div>

        {/* Class & Subject row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Class Level *</Label>
            <Select
              value={form.classLevel}
              onValueChange={(v) =>
                setForm((p) => ({ ...p, classLevel: v, subjectId: "" }))
              }
            >
              <SelectTrigger
                data-ocid="upload.class.select"
                className="bg-muted/30 border-border"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CLASS_LEVELS.map((l) => (
                  <SelectItem key={l} value={l}>
                    Class {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Subject *</Label>
            <Select
              value={form.subjectId}
              onValueChange={(v) => setForm((p) => ({ ...p, subjectId: v }))}
              disabled={filteredSubjects.length === 0}
            >
              <SelectTrigger
                data-ocid="upload.subject.select"
                className="bg-muted/30 border-border"
              >
                <SelectValue
                  placeholder={
                    filteredSubjects.length === 0
                      ? "No subjects yet"
                      : "Select subject"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {filteredSubjects.map((s) => (
                  <SelectItem key={s.id.toString()} value={s.id.toString()}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* File upload zone */}
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">File *</Label>
          <label
            data-ocid="upload.dropzone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="rounded-xl border-2 border-dashed border-border hover:border-primary/50 bg-muted/20 hover:bg-primary/5 transition-colors cursor-pointer p-8 text-center group block"
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              data-ocid="upload.upload_button"
              onChange={handleFileChange}
              accept="*/*"
            />
            {file ? (
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center mx-auto">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <p className="font-medium text-sm">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  data-ocid="upload.remove.button"
                >
                  <X className="w-3.5 h-3.5 mr-1" /> Remove
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="w-8 h-8 text-muted-foreground mx-auto group-hover:text-primary transition-colors" />
                <p className="text-sm font-medium group-hover:text-primary transition-colors">
                  Drag & drop or click to upload
                </p>
                <p className="text-xs text-muted-foreground">
                  Any format: PDF, Video, Audio, Images, Documents,
                  Presentations
                </p>
                <p className="text-xs text-muted-foreground font-medium">
                  Max file size: 1GB • Any format supported
                </p>
              </div>
            )}
          </label>
        </div>

        {/* File type override */}
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">
            File Type{" "}
            <span className="text-muted-foreground text-xs font-normal">
              (auto-detected, can override)
            </span>
          </Label>
          <Input
            data-ocid="upload.filetype.input"
            value={form.fileType}
            onChange={(e) =>
              setForm((p) => ({ ...p, fileType: e.target.value }))
            }
            placeholder="e.g. pdf, video/mp4, application/msword"
            className="bg-muted/30 border-border focus:border-primary/50"
          />
        </div>

        {/* Upload progress */}
        {progress !== null && (
          <div className="space-y-2" data-ocid="upload.loading_state">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Uploading...</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>
        )}

        <Button
          data-ocid="upload.submit.button"
          onClick={handleSubmit}
          disabled={uploadMut.isPending || !file}
          className="w-full bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 font-display font-semibold h-11"
          variant="outline"
        >
          {uploadMut.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Upload Content
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

// ── Manage Content Tab ───────────────────────────────────────────────────────

function ManageContentTab() {
  const { data: allSubjects } = useAllSubjects();
  const [classFilter, setClassFilter] = useState<string>("all");
  const deleteMut = useDeleteContent();
  const updateMut = useUpdateContent();

  const [deleteItem, setDeleteItem] = useState<ContentItem | null>(null);
  const [editItem, setEditItem] = useState<ContentItem | null>(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    fileType: "",
    subjectId: "",
    classLevel: "9",
  });

  const { data: class9 } = useContentByClass("9");
  const { data: class10 } = useContentByClass("10");
  const { data: class11 } = useContentByClass("11");

  const allContent = [
    ...(class9 ?? []),
    ...(class10 ?? []),
    ...(class11 ?? []),
  ];
  const filteredContent =
    classFilter === "all"
      ? allContent
      : allContent.filter((c) => c.classLevel === classFilter);

  const getSubjectName = (id: bigint) =>
    allSubjects?.find((s) => s.id === id)?.name ?? `Subject ${id}`;

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await deleteMut.mutateAsync(deleteItem.id);
      toast.success("Content deleted");
      setDeleteItem(null);
    } catch {
      toast.error("Failed to delete content");
    }
  };

  const openEdit = (item: ContentItem) => {
    setEditItem(item);
    setEditForm({
      title: item.title,
      description: item.description,
      fileType: item.fileType,
      subjectId: item.subjectId.toString(),
      classLevel: item.classLevel,
    });
  };

  const handleUpdate = async () => {
    if (!editItem) return;
    try {
      await updateMut.mutateAsync({
        id: editItem.id,
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        fileType: editForm.fileType,
        subjectId: BigInt(editForm.subjectId),
        classLevel: editForm.classLevel,
        file: null,
      });
      toast.success("Content updated");
      setEditItem(null);
    } catch {
      toast.error("Failed to update content");
    }
  };

  const filteredSubjectsForEdit =
    allSubjects?.filter((s) => s.classLevel === editForm.classLevel) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display font-bold text-xl">Manage Content</h2>
          <p className="text-sm text-muted-foreground">
            {allContent.length} total items across all classes
          </p>
        </div>

        {/* Class filter */}
        <div className="flex gap-2">
          {["all", ...CLASS_LEVELS].map((level) => (
            <Button
              key={level}
              size="sm"
              data-ocid={`content.filter.tab.${level}`}
              variant={classFilter === level ? "default" : "outline"}
              onClick={() => setClassFilter(level)}
              className={
                classFilter === level
                  ? "bg-primary/20 text-primary border border-primary/40"
                  : "border-border text-muted-foreground hover:text-foreground"
              }
            >
              {level === "all" ? "All" : `Class ${level}`}
            </Button>
          ))}
        </div>
      </div>

      {filteredContent.length === 0 ? (
        <div
          data-ocid="content.empty_state"
          className="rounded-xl border border-dashed border-border p-12 text-center"
        >
          <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
          <p className="font-display font-semibold text-lg mb-1">
            No content yet
          </p>
          <p className="text-sm text-muted-foreground">
            Upload content in the Upload tab.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredContent.map((item, idx) => (
            <div
              key={item.id.toString()}
              data-ocid={`content.item.${idx + 1}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors"
            >
              <div className="flex-1 min-w-0 space-y-1">
                <p className="font-medium text-sm truncate">{item.title}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <FileTypeBadge fileType={item.fileType} showIcon={false} />
                  <span className="text-xs text-muted-foreground">
                    {getSubjectName(item.subjectId)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Class {item.classLevel}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(item.uploadedAt)}
                  </span>
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Button
                  size="sm"
                  variant="ghost"
                  data-ocid={`content.edit.button.${idx + 1}`}
                  className="text-muted-foreground hover:text-foreground h-8 w-8 p-0"
                  onClick={() => openEdit(item)}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  data-ocid={`content.delete.button.${idx + 1}`}
                  className="text-muted-foreground hover:text-destructive h-8 w-8 p-0"
                  onClick={() => setDeleteItem(item)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editItem} onOpenChange={(o) => !o && setEditItem(null)}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="content.edit.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">Edit Content</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm">Title *</Label>
              <Input
                data-ocid="content.edit.title.input"
                value={editForm.title}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, title: e.target.value }))
                }
                className="bg-muted/30 border-border"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Description</Label>
              <Textarea
                data-ocid="content.edit.description.textarea"
                value={editForm.description}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, description: e.target.value }))
                }
                className="bg-muted/30 border-border resize-none"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm">Class Level</Label>
                <Select
                  value={editForm.classLevel}
                  onValueChange={(v) =>
                    setEditForm((p) => ({ ...p, classLevel: v, subjectId: "" }))
                  }
                >
                  <SelectTrigger
                    data-ocid="content.edit.class.select"
                    className="bg-muted/30 border-border"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CLASS_LEVELS.map((l) => (
                      <SelectItem key={l} value={l}>
                        Class {l}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Subject</Label>
                <Select
                  value={editForm.subjectId}
                  onValueChange={(v) =>
                    setEditForm((p) => ({ ...p, subjectId: v }))
                  }
                >
                  <SelectTrigger
                    data-ocid="content.edit.subject.select"
                    className="bg-muted/30 border-border"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredSubjectsForEdit.map((s) => (
                      <SelectItem key={s.id.toString()} value={s.id.toString()}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">File Type</Label>
              <Input
                data-ocid="content.edit.filetype.input"
                value={editForm.fileType}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, fileType: e.target.value }))
                }
                className="bg-muted/30 border-border"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              data-ocid="content.edit.cancel.button"
              onClick={() => setEditItem(null)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="content.edit.save.button"
              onClick={handleUpdate}
              disabled={updateMut.isPending}
              className="bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30"
              variant="outline"
            >
              {updateMut.isPending ? (
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
              ) : null}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
      >
        <AlertDialogContent
          className="bg-card border-border"
          data-ocid="content.delete.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Delete Content?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete{" "}
              <strong>"{deleteItem?.title}"</strong>. This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="content.delete.cancel.button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="content.delete.confirm.button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMut.isPending ? (
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ── Main Admin Dashboard ─────────────────────────────────────────────────────

export default function AdminDashboard() {
  const { isAdmin, logout } = useAdminAuth();
  const { identity, isInitializing } = useInternetIdentity();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("subjects");

  // Redirect to login if:
  // - No session admin flag, OR
  // - Session says admin but II identity is gone (e.g. cleared on page reload without stored II)
  useEffect(() => {
    if (isInitializing) return; // Wait for II to restore identity from storage
    if (!isAdmin || !identity) {
      void navigate({ to: "/admin/login" });
    }
  }, [isAdmin, identity, isInitializing, navigate]);

  const handleLogout = () => {
    logout();
    void navigate({ to: "/admin/login" });
  };

  if (isInitializing || !isAdmin || !identity) {
    return (
      <main className="flex-1 flex items-center justify-center pt-16">
        <div className="text-center" data-ocid="admin.loading_state">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
          <p className="text-muted-foreground">
            {isInitializing ? "Restoring session..." : "Redirecting..."}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center glow-cyan">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="font-display font-black text-2xl sm:text-3xl">
                  Admin Dashboard
                </h1>
                <p className="text-xs text-muted-foreground">
                  Manage subjects and educational content
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              data-ocid="admin.logout.button"
              onClick={handleLogout}
              className="border-border hover:border-destructive/60 hover:text-destructive text-xs gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </Button>
          </div>
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-8 bg-muted/30 border border-border p-1 h-auto gap-1">
            <TabsTrigger
              value="subjects"
              data-ocid="admin.subjects.tab"
              className="flex items-center gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border data-[state=active]:border-primary/40"
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Manage Subjects</span>
              <span className="sm:hidden">Subjects</span>
            </TabsTrigger>
            <TabsTrigger
              value="upload"
              data-ocid="admin.upload.tab"
              className="flex items-center gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border data-[state=active]:border-primary/40"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Upload Content</span>
              <span className="sm:hidden">Upload</span>
            </TabsTrigger>
            <TabsTrigger
              value="content"
              data-ocid="admin.content.tab"
              className="flex items-center gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border data-[state=active]:border-primary/40"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Manage Content</span>
              <span className="sm:hidden">Content</span>
            </TabsTrigger>
          </TabsList>

          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <TabsContent value="subjects" className="mt-0">
              <ManageSubjectsTab />
            </TabsContent>
            <TabsContent value="upload" className="mt-0">
              <UploadContentTab />
            </TabsContent>
            <TabsContent value="content" className="mt-0">
              <ManageContentTab />
            </TabsContent>
          </motion.div>
        </Tabs>
      </div>
    </main>
  );
}
