import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalBlob } from "../backend";
import type { ContentItem, Subject, UserRole } from "../backend.d";
import { useActor } from "./useActor";

// ─── Subjects ───────────────────────────────────────────────────────────────

export function useAllSubjects() {
  const { actor, isFetching } = useActor();
  return useQuery<Subject[]>({
    queryKey: ["subjects"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSubjects();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubjectsByClass(classLevel: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Subject[]>({
    queryKey: ["subjects", "class", classLevel],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSubjectsByClassLevel(classLevel);
    },
    enabled: !!actor && !isFetching && !!classLevel,
  });
}

// ─── Content Items ───────────────────────────────────────────────────────────

export function useContentBySubject(subjectId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<ContentItem[]>({
    queryKey: ["content", "subject", subjectId?.toString()],
    queryFn: async () => {
      if (!actor || subjectId === null) return [];
      return actor.getContentItemsBySubject(subjectId);
    },
    enabled: !!actor && !isFetching && subjectId !== null,
  });
}

export function useContentByClass(classLevel: string) {
  const { actor, isFetching } = useActor();
  return useQuery<ContentItem[]>({
    queryKey: ["content", "class", classLevel],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getContentItemsByClassLevel(classLevel);
    },
    enabled: !!actor && !isFetching && !!classLevel,
  });
}

// ─── Auth ───────────────────────────────────────────────────────────────────

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) return "guest" as UserRole;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Mutations ───────────────────────────────────────────────────────────────

export function useAddSubject() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      classLevel,
      description,
    }: {
      name: string;
      classLevel: string;
      description: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.addSubject(name, classLevel, description);
      if (result.__kind__ === "err") throw new Error("Failed to add subject");
      return result.ok;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["subjects"] });
    },
  });
}

export function useUpdateSubject() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      name,
      classLevel,
      description,
    }: {
      id: bigint;
      name: string;
      classLevel: string;
      description: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.updateSubject(
        id,
        name,
        classLevel,
        description,
      );
      if (result.__kind__ === "err")
        throw new Error("Failed to update subject");
      return result.ok;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["subjects"] });
    },
  });
}

export function useDeleteSubject() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.deleteSubject(id);
      if (result.__kind__ === "err")
        throw new Error("Failed to delete subject");
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["subjects"] });
      void qc.invalidateQueries({ queryKey: ["content"] });
    },
  });
}

export function useUploadContent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      description,
      file,
      fileType,
      subjectId,
      classLevel,
      onProgress,
    }: {
      title: string;
      description: string;
      file: File;
      fileType: string;
      subjectId: bigint;
      classLevel: string;
      onProgress?: (pct: number) => void;
    }) => {
      if (!actor) throw new Error("Not connected");
      const bytes = new Uint8Array(await file.arrayBuffer());
      let blob = ExternalBlob.fromBytes(bytes);
      if (onProgress) {
        blob = blob.withUploadProgress(onProgress);
      }
      const result = await actor.uploadContentItem(
        title,
        description,
        blob,
        fileType,
        subjectId,
        classLevel,
      );
      if (result.__kind__ === "err") {
        if (result.err.__kind__ === "subjectNotFound") {
          throw new Error("Subject not found");
        }
        throw new Error("Upload failed");
      }
      return result.ok;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["content"] });
    },
  });
}

export function useUpdateContent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      title,
      description,
      file,
      fileType,
      subjectId,
      classLevel,
    }: {
      id: bigint;
      title: string;
      description: string;
      file?: File | null;
      fileType: string;
      subjectId: bigint;
      classLevel: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let blob: any = null;
      if (file) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        blob = ExternalBlob.fromBytes(bytes);
      }
      const result = await actor.updateContentItem(
        id,
        title,
        description,
        blob,
        fileType,
        subjectId,
        classLevel,
      );
      if (result.__kind__ === "err")
        throw new Error("Failed to update content");
      return result.ok;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["content"] });
    },
  });
}

export function useDeleteContent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.deleteContentItem(id);
      if (result.__kind__ === "err")
        throw new Error("Failed to delete content");
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["content"] });
    },
  });
}
