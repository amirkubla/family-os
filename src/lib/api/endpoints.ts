/**
 * endpoints.ts — Typed API functions per resource.
 */

import { Platform } from "react-native";

import { loadSession } from "@src/auth/storage";
import { http } from "./http";
import type {
  ApiFamily,
  ApiGroceryItem,
  ApiNote,
  ApiChore,
  ApiProject,
  ApiKid,
  ApiScheduleBlock,
  ApiFamilyMember,
  ApiFamilyEvent,
  ApiBudgetCategory,
  ApiExpense,
  ApiFolder,
  ApiDocument,
} from "./types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const fam = (familyId: string) => `/v1/family/${familyId}`;

// ---------------------------------------------------------------------------
// Family
// ---------------------------------------------------------------------------

export const familyApi = {
  list: () => http.get<ApiFamily[]>("/v1/family"),
  get: (familyId: string) =>
    http.get<ApiFamily>(`/v1/family/${familyId}`),
  getByName: (name: string) =>
    http.get<ApiFamily>(`/v1/family/by-name/${encodeURIComponent(name)}`),
  create: (data: { name: string }) =>
    http.post<ApiFamily>("/v1/family", data),
  update: (familyId: string, data: { name: string }) =>
    http.put<ApiFamily>(`/v1/family/${familyId}`, data),
};

// ---------------------------------------------------------------------------
// Customizations  (per-family preferences blob)
// ---------------------------------------------------------------------------

import type { FamilyCustomizations } from "@src/models/customization";

export const customizationsApi = {
  get: (familyId: string) =>
    http.get<FamilyCustomizations>(`/v1/family/${familyId}/customizations`),
  // The backend replaces the whole JSONB on PUT — always send the complete
  // object (callers compose from existing state + their patch).
  put: (familyId: string, data: FamilyCustomizations) =>
    http.put<FamilyCustomizations>(
      `/v1/family/${familyId}/customizations`,
      data,
    ),
};

// ---------------------------------------------------------------------------
// Grocery
// ---------------------------------------------------------------------------

export const groceryApi = {
  list: (fid: string) =>
    http.get<ApiGroceryItem[]>(`${fam(fid)}/grocery`),

  create: (fid: string, data: Omit<ApiGroceryItem, "familyId" | "createdAt" | "updatedAt">) =>
    http.post<ApiGroceryItem>(`${fam(fid)}/grocery`, data),

  upsert: (fid: string, data: Omit<ApiGroceryItem, "familyId" | "createdAt" | "updatedAt">) =>
    http.put<ApiGroceryItem>(`${fam(fid)}/grocery/${data.id}`, data),

  update: (fid: string, id: string, data: Partial<ApiGroceryItem>) =>
    http.patch<ApiGroceryItem>(`${fam(fid)}/grocery/${id}`, data),

  delete: (fid: string, id: string) =>
    http.delete<{ deleted: boolean }>(`${fam(fid)}/grocery/${id}`),
};

// ---------------------------------------------------------------------------
// Notes
// ---------------------------------------------------------------------------

export const notesApi = {
  list: (fid: string) =>
    http.get<ApiNote[]>(`${fam(fid)}/notes`),

  create: (fid: string, data: Omit<ApiNote, "familyId" | "createdAt" | "updatedAt">) =>
    http.post<ApiNote>(`${fam(fid)}/notes`, data),

  upsert: (fid: string, data: Omit<ApiNote, "familyId" | "createdAt" | "updatedAt">) =>
    http.put<ApiNote>(`${fam(fid)}/notes/${data.id}`, data),

  update: (fid: string, id: string, data: Partial<ApiNote>) =>
    http.patch<ApiNote>(`${fam(fid)}/notes/${id}`, data),

  delete: (fid: string, id: string) =>
    http.delete<{ deleted: boolean }>(`${fam(fid)}/notes/${id}`),
};

// ---------------------------------------------------------------------------
// Chores
// ---------------------------------------------------------------------------

export const choresApi = {
  list: (fid: string) =>
    http.get<ApiChore[]>(`${fam(fid)}/chores`),

  create: (fid: string, data: Omit<ApiChore, "familyId" | "createdAt" | "updatedAt">) =>
    http.post<ApiChore>(`${fam(fid)}/chores`, data),

  upsert: (fid: string, data: Omit<ApiChore, "familyId" | "createdAt" | "updatedAt">) =>
    http.put<ApiChore>(`${fam(fid)}/chores/${data.id}`, data),

  update: (fid: string, id: string, data: Partial<ApiChore>) =>
    http.patch<ApiChore>(`${fam(fid)}/chores/${id}`, data),

  delete: (fid: string, id: string) =>
    http.delete<{ deleted: boolean }>(`${fam(fid)}/chores/${id}`),
};

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export const projectsApi = {
  list: (fid: string) =>
    http.get<ApiProject[]>(`${fam(fid)}/projects`),

  create: (fid: string, data: Omit<ApiProject, "familyId" | "createdAt" | "updatedAt">) =>
    http.post<ApiProject>(`${fam(fid)}/projects`, data),

  upsert: (fid: string, data: Omit<ApiProject, "familyId" | "createdAt" | "updatedAt">) =>
    http.put<ApiProject>(`${fam(fid)}/projects/${data.id}`, data),

  update: (fid: string, id: string, data: Partial<ApiProject>) =>
    http.patch<ApiProject>(`${fam(fid)}/projects/${id}`, data),

  delete: (fid: string, id: string) =>
    http.delete<{ deleted: boolean }>(`${fam(fid)}/projects/${id}`),
};

// ---------------------------------------------------------------------------
// Kids
// ---------------------------------------------------------------------------

export const kidsApi = {
  list: (fid: string) =>
    http.get<ApiKid[]>(`${fam(fid)}/kids`),

  create: (fid: string, data: Omit<ApiKid, "familyId" | "createdAt" | "updatedAt">) =>
    http.post<ApiKid>(`${fam(fid)}/kids`, data),

  upsert: (fid: string, data: Omit<ApiKid, "familyId" | "createdAt" | "updatedAt">) =>
    http.put<ApiKid>(`${fam(fid)}/kids/${data.id}`, data),

  update: (fid: string, id: string, data: Partial<ApiKid>) =>
    http.patch<ApiKid>(`${fam(fid)}/kids/${id}`, data),

  delete: (fid: string, id: string) =>
    http.delete<{ deleted: boolean }>(`${fam(fid)}/kids/${id}`),
};

// ---------------------------------------------------------------------------
// Schedule Blocks
// ---------------------------------------------------------------------------

export const scheduleBlocksApi = {
  list: (fid: string) =>
    http.get<ApiScheduleBlock[]>(`${fam(fid)}/schedule-blocks`),

  create: (fid: string, data: Omit<ApiScheduleBlock, "familyId" | "createdAt" | "updatedAt">) =>
    http.post<ApiScheduleBlock>(`${fam(fid)}/schedule-blocks`, data),

  upsert: (fid: string, data: Omit<ApiScheduleBlock, "familyId" | "createdAt" | "updatedAt">) =>
    http.put<ApiScheduleBlock>(`${fam(fid)}/schedule-blocks/${data.id}`, data),

  update: (fid: string, id: string, data: Partial<ApiScheduleBlock>) =>
    http.patch<ApiScheduleBlock>(`${fam(fid)}/schedule-blocks/${id}`, data),

  delete: (fid: string, id: string) =>
    http.delete<{ deleted: boolean }>(`${fam(fid)}/schedule-blocks/${id}`),
};

// ---------------------------------------------------------------------------
// Family Members
// ---------------------------------------------------------------------------

export const familyMembersApi = {
  list: (fid: string) =>
    http.get<ApiFamilyMember[]>(`${fam(fid)}/members`),

  create: (fid: string, data: Omit<ApiFamilyMember, "familyId" | "createdAt" | "updatedAt">) =>
    http.post<ApiFamilyMember>(`${fam(fid)}/members`, data),

  upsert: (fid: string, data: Omit<ApiFamilyMember, "familyId" | "createdAt" | "updatedAt">) =>
    http.put<ApiFamilyMember>(`${fam(fid)}/members/${data.id}`, data),

  update: (fid: string, id: string, data: Partial<ApiFamilyMember>) =>
    http.patch<ApiFamilyMember>(`${fam(fid)}/members/${id}`, data),

  delete: (fid: string, id: string) =>
    http.delete<{ deleted: boolean }>(`${fam(fid)}/members/${id}`),

  /** Link the current user to a family member. */
  claim: (fid: string, memberId: string) =>
    http.post<ApiFamilyMember>(`${fam(fid)}/members/${memberId}/claim`, {}),
};

// ---------------------------------------------------------------------------
// Invites
// ---------------------------------------------------------------------------

export const invitesApi = {
  create: (fid: string) =>
    http.post<{ id: string; code: string; expiresAt: number }>(
      `${fam(fid)}/invites`,
      {},
    ),
};

// ---------------------------------------------------------------------------
// Telegram (calls the Assistant service, not the family-os backend)
// ---------------------------------------------------------------------------

const ASSISTANT_URL = process.env.EXPO_PUBLIC_ASSISTANT_URL ?? "https://family-ai-assistant-m7braajria-zf.a.run.app";

// The Assistant verifies the caller by forwarding this JWT to family-os
// GET /v1/auth/me, so every Assistant call must carry it.
async function assistantAuthHeaders(): Promise<Record<string, string>> {
  const session = await loadSession().catch(() => null);
  return session?.token ? { Authorization: `Bearer ${session.token}` } : {};
}

export const telegramApi = {
  generateCode: async (familyId: string) => {
    const res = await fetch(`${ASSISTANT_URL}/telegram/generate-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await assistantAuthHeaders()) },
      body: JSON.stringify({ family_id: familyId }),
    });
    if (!res.ok) throw new Error(`Assistant API ${res.status}`);
    return res.json() as Promise<{ code: string; expires_in_minutes: number }>;
  },
};

// Voice (POC): upload a recorded clip; the Assistant transcribes it
// (gpt-4o-transcribe) and returns structured data WITHOUT writing it — the app
// reviews + writes. Audio is multipart/form-data (field name "audio").
export interface VoiceGroceryResult {
  transcript: string;
  items: {
    title: string;
    qty?: string | null;
    shopping_category: string;
    subcategory?: string | null;
  }[];
}

export interface VoiceNoteResult {
  transcript: string;
  title: string;
  body: string;
}

export interface VoiceChoreResult {
  transcript: string;
  items: { title: string }[];
}

export interface VoiceProjectResult {
  transcript: string;
  title: string;
  description: string;
}

export interface VoicePaymentResult {
  transcript: string;
  payment: {
    title: string;
    amount: number | null; // shekels
    is_recurring: boolean;
    recurrence_type: "weekly" | "monthly" | null;
    recurrence_day: number | null;
    category: string | null;
    payer: string | null;
  };
  /** Machine keys ("amount" | "recurrence") to map to a Hebrew message. */
  missing: string[];
}

export interface VoiceEventResult {
  transcript: string;
  event: {
    title: string;
    is_recurring: boolean;
    date: string | null;
    start_time: string | null;
    end_time: string | null;
    all_day: boolean;
    days_of_week: number[];
    assignee_type: "member" | "kid" | null;
    assignee_name: string | null;
    location: string | null;
    reminders: number[];
  };
  /** Machine keys ("title"|"date"|"time"|"days") to map to a Hebrew message. */
  missing: string[];
}

/**
 * Build a multipart body carrying the recorded audio. On web the recorder
 * yields a blob: URL → fetch it into a real Blob (the RN {uri} file trick is
 * native-only and would send an empty/garbled part on web).
 */
async function buildAudioForm(audioUri: string): Promise<FormData> {
  const form = new FormData();
  if (Platform.OS === "web") {
    const blob = await (await fetch(audioUri)).blob();
    const ext = blob.type.includes("webm")
      ? "webm"
      : blob.type.includes("mp4") || blob.type.includes("mpeg")
        ? "mp4"
        : "m4a";
    form.append("audio", blob, `voice.${ext}`);
  } else {
    form.append("audio", { uri: audioUri, name: "voice.m4a", type: "audio/m4a" } as any);
  }
  return form;
}

export const voiceApi = {
  grocery: async (
    audioUri: string,
    taxonomy?: Record<string, string[]>,
  ): Promise<VoiceGroceryResult> => {
    const form = await buildAudioForm(audioUri);
    // The family's sub-category taxonomy so the Assistant can categorize items.
    if (taxonomy) form.append("subcategories", JSON.stringify(taxonomy));
    const res = await fetch(`${ASSISTANT_URL}/voice/grocery`, { method: "POST", headers: await assistantAuthHeaders(), body: form });
    if (!res.ok) throw new Error(`Assistant voice API ${res.status}`);
    return res.json() as Promise<VoiceGroceryResult>;
  },

  // Free-form note: returns the transcript as the body + an LLM-generated title.
  note: async (audioUri: string): Promise<VoiceNoteResult> => {
    const form = await buildAudioForm(audioUri);
    const res = await fetch(`${ASSISTANT_URL}/voice/note`, { method: "POST", headers: await assistantAuthHeaders(), body: form });
    if (!res.ok) throw new Error(`Assistant voice API ${res.status}`);
    return res.json() as Promise<VoiceNoteResult>;
  },

  // To-do tasks: returns a list of task titles parsed from the clip.
  chore: async (audioUri: string): Promise<VoiceChoreResult> => {
    const form = await buildAudioForm(audioUri);
    const res = await fetch(`${ASSISTANT_URL}/voice/chore`, { method: "POST", headers: await assistantAuthHeaders(), body: form });
    if (!res.ok) throw new Error(`Assistant voice API ${res.status}`);
    return res.json() as Promise<VoiceChoreResult>;
  },

  // Project: returns the transcript as the description + an LLM-generated name.
  project: async (audioUri: string): Promise<VoiceProjectResult> => {
    const form = await buildAudioForm(audioUri);
    const res = await fetch(`${ASSISTANT_URL}/voice/project`, { method: "POST", headers: await assistantAuthHeaders(), body: form });
    if (!res.ok) throw new Error(`Assistant voice API ${res.status}`);
    return res.json() as Promise<VoiceProjectResult>;
  },

  // Payment: parsed expense + a `missing` check. `context` carries the family's
  // budget-category names + member names so the LLM can derive category/payer.
  payment: async (
    audioUri: string,
    context?: { categories: string[]; members: string[] },
  ): Promise<VoicePaymentResult> => {
    const form = await buildAudioForm(audioUri);
    if (context) form.append("context", JSON.stringify(context));
    const res = await fetch(`${ASSISTANT_URL}/voice/payment`, { method: "POST", headers: await assistantAuthHeaders(), body: form });
    if (!res.ok) throw new Error(`Assistant voice API ${res.status}`);
    return res.json() as Promise<VoicePaymentResult>;
  },

  // Calendar event: parsed event + a `missing` check. `context` carries today's
  // date (to resolve relative dates) + member/kid names (to match an assignee).
  event: async (
    audioUri: string,
    context?: { today: string; members: string[]; kids: string[] },
  ): Promise<VoiceEventResult> => {
    const form = await buildAudioForm(audioUri);
    if (context) form.append("context", JSON.stringify(context));
    const res = await fetch(`${ASSISTANT_URL}/voice/event`, { method: "POST", headers: await assistantAuthHeaders(), body: form });
    if (!res.ok) throw new Error(`Assistant voice API ${res.status}`);
    return res.json() as Promise<VoiceEventResult>;
  },
};

// ---------------------------------------------------------------------------
// Budget Categories
// ---------------------------------------------------------------------------

export const budgetCategoriesApi = {
  list: (fid: string) =>
    http.get<ApiBudgetCategory[]>(`${fam(fid)}/budget-categories`),

  create: (fid: string, data: Omit<ApiBudgetCategory, "familyId" | "createdAt" | "updatedAt">) =>
    http.post<ApiBudgetCategory>(`${fam(fid)}/budget-categories`, data),

  upsert: (fid: string, data: Omit<ApiBudgetCategory, "familyId" | "createdAt" | "updatedAt">) =>
    http.put<ApiBudgetCategory>(`${fam(fid)}/budget-categories/${data.id}`, data),

  update: (fid: string, id: string, data: Partial<ApiBudgetCategory>) =>
    http.patch<ApiBudgetCategory>(`${fam(fid)}/budget-categories/${id}`, data),

  delete: (fid: string, id: string) =>
    http.delete<{ deleted: boolean }>(`${fam(fid)}/budget-categories/${id}`),
};

// ---------------------------------------------------------------------------
// Expenses
// ---------------------------------------------------------------------------

export const expensesApi = {
  list: (fid: string) =>
    http.get<ApiExpense[]>(`${fam(fid)}/expenses`),

  create: (fid: string, data: Omit<ApiExpense, "familyId" | "createdAt" | "updatedAt">) =>
    http.post<ApiExpense>(`${fam(fid)}/expenses`, data),

  upsert: (fid: string, data: Omit<ApiExpense, "familyId" | "createdAt" | "updatedAt">) =>
    http.put<ApiExpense>(`${fam(fid)}/expenses/${data.id}`, data),

  update: (fid: string, id: string, data: Partial<ApiExpense>) =>
    http.patch<ApiExpense>(`${fam(fid)}/expenses/${id}`, data),

  delete: (fid: string, id: string) =>
    http.delete<{ deleted: boolean }>(`${fam(fid)}/expenses/${id}`),
};

// ---------------------------------------------------------------------------
// Family Events
// ---------------------------------------------------------------------------

export const familyEventsApi = {
  list: (fid: string) =>
    http.get<ApiFamilyEvent[]>(`${fam(fid)}/family-events`),

  create: (fid: string, data: Omit<ApiFamilyEvent, "familyId" | "createdAt" | "updatedAt">) =>
    http.post<ApiFamilyEvent>(`${fam(fid)}/family-events`, data),

  upsert: (fid: string, data: Omit<ApiFamilyEvent, "familyId" | "createdAt" | "updatedAt">) =>
    http.put<ApiFamilyEvent>(`${fam(fid)}/family-events/${data.id}`, data),

  update: (fid: string, id: string, data: Partial<ApiFamilyEvent>) =>
    http.patch<ApiFamilyEvent>(`${fam(fid)}/family-events/${id}`, data),

  delete: (fid: string, id: string) =>
    http.delete<{ deleted: boolean }>(`${fam(fid)}/family-events/${id}`),
};

// ---------------------------------------------------------------------------
// Folders  (document tree — metadata)
// ---------------------------------------------------------------------------

export const foldersApi = {
  list: (fid: string) => http.get<ApiFolder[]>(`${fam(fid)}/folders`),

  create: (
    fid: string,
    data: { name: string; parentId?: string | null; createdByMemberId?: string | null },
  ) => http.post<ApiFolder>(`${fam(fid)}/folders`, data),

  update: (fid: string, id: string, data: { name?: string; parentId?: string | null }) =>
    http.patch<ApiFolder>(`${fam(fid)}/folders/${id}`, data),

  delete: (fid: string, id: string) =>
    http.delete<{ deleted: boolean }>(`${fam(fid)}/folders/${id}`),
};

// ---------------------------------------------------------------------------
// Documents  (file metadata; bytes go straight to/from GCS via signed URLs)
// ---------------------------------------------------------------------------

export const documentsApi = {
  list: (fid: string) => http.get<ApiDocument[]>(`${fam(fid)}/documents`),

  /** Step 1: create a pending row + get a V4 signed PUT URL. */
  initUpload: (
    fid: string,
    data: {
      name: string;
      contentType: string;
      folderId?: string | null;
      sizeBytes?: number;
      uploadedByMemberId?: string | null;
    },
  ) =>
    http.post<{ document: ApiDocument; upload: { url: string; expiresAt: number } }>(
      `${fam(fid)}/documents/init-upload`,
      data,
    ),

  /** Step 3 (after PUTting bytes to GCS): mark ready + record real size. */
  confirm: (fid: string, id: string, data?: { pageCount?: number }) =>
    http.post<ApiDocument>(`${fam(fid)}/documents/${id}/confirm`, data ?? {}),

  /** Short-TTL signed GET URL for viewing/downloading. */
  downloadUrl: (fid: string, id: string) =>
    http.get<{ url: string; expiresAt: number; name: string; contentType: string }>(
      `${fam(fid)}/documents/${id}/download-url`,
    ),

  update: (fid: string, id: string, data: { name?: string; folderId?: string | null }) =>
    http.patch<ApiDocument>(`${fam(fid)}/documents/${id}`, data),

  delete: (fid: string, id: string) =>
    http.delete<{ deleted: boolean }>(`${fam(fid)}/documents/${id}`),
};
