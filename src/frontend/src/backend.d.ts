import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type CreateContentItemError = {
    __kind__: "subjectNotFound";
    subjectNotFound: null;
} | {
    __kind__: "systemError";
    systemError: string;
};
export type UpdateSubjectError = {
    __kind__: "duplicateSubject";
    duplicateSubject: null;
} | {
    __kind__: "systemError";
    systemError: string;
} | {
    __kind__: "notFound";
    notFound: null;
};
export type UpdateContentItemError = {
    __kind__: "systemError";
    systemError: string;
} | {
    __kind__: "notFound";
    notFound: null;
};
export interface ContentItem {
    id: bigint;
    title: string;
    file: ExternalBlob;
    description: string;
    fileType: string;
    subjectId: bigint;
    classLevel: string;
    uploadedAt: bigint;
}
export type CreateSubjectError = {
    __kind__: "duplicateSubject";
    duplicateSubject: null;
} | {
    __kind__: "systemError";
    systemError: string;
};
export interface Subject {
    id: bigint;
    name: string;
    description: string;
    classLevel: string;
}
export interface UserProfile {
    name: string;
}
export enum DeleteContentItemError {
    notFound = "notFound"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addSubject(name: string, classLevel: string, description: string): Promise<{
        __kind__: "ok";
        ok: Subject;
    } | {
        __kind__: "err";
        err: CreateSubjectError;
    }>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createContentItemTest(title: string, description: string, file: ExternalBlob, fileType: string, subjectId: bigint, classLevel: string, uploadedAt: bigint): Promise<ContentItem>;
    deleteContentItem(id: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: DeleteContentItemError;
    }>;
    deleteSubject(id: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: DeleteSubjectError;
    }>;
    getAllSubjects(): Promise<Array<Subject>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getContentItemById(id: bigint): Promise<{
        __kind__: "ok";
        ok: ContentItem;
    } | {
        __kind__: "err";
        err: GetContentItemError;
    }>;
    getContentItemsByClassLevel(classLevel: string): Promise<Array<ContentItem>>;
    getContentItemsBySubject(subjectId: bigint): Promise<Array<ContentItem>>;
    getSubjectById(id: bigint): Promise<{
        __kind__: "ok";
        ok: Subject;
    } | {
        __kind__: "err";
        err: GetSubjectError;
    }>;
    getSubjectsByClassLevel(classLevel: string): Promise<Array<Subject>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateContentItem(id: bigint, title: string, description: string, file: ExternalBlob | null, fileType: string, subjectId: bigint, classLevel: string): Promise<{
        __kind__: "ok";
        ok: ContentItem;
    } | {
        __kind__: "err";
        err: UpdateContentItemError;
    }>;
    updateSubject(id: bigint, name: string, classLevel: string, description: string): Promise<{
        __kind__: "ok";
        ok: Subject;
    } | {
        __kind__: "err";
        err: UpdateSubjectError;
    }>;
    uploadContentItem(title: string, description: string, file: ExternalBlob, fileType: string, subjectId: bigint, classLevel: string): Promise<{
        __kind__: "ok";
        ok: ContentItem;
    } | {
        __kind__: "err";
        err: CreateContentItemError;
    }>;
}
