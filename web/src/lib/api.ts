import { siteConfig } from "@/config/site";
import type {
  HealthResponse,
  PaginatedResponse,
  Project,
  WhatsAppClickPayload,
} from "@/types/api";

const BASE_URL = siteConfig.api.baseUrl;

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
    next: { revalidate: 60 },
  });
  if (!res.ok) {
    throw new Error(`API request failed: ${res.status} ${path}`);
  }
  return res.json() as Promise<T>;
}

export function fetchHealth(): Promise<HealthResponse> {
  return apiFetch<HealthResponse>("/health/");
}

export function fetchProjects(): Promise<PaginatedResponse<Project>> {
  return apiFetch<PaginatedResponse<Project>>("/projects/");
}

/**
 * Fire-and-forget WhatsApp click tracking. Never awaited and never throws —
 * a tracking failure must not interrupt navigation to wa.me.
 */
export function trackWhatsAppClick(payload: WhatsAppClickPayload): void {
  try {
    void fetch(`${BASE_URL}/whatsapp/clicks/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Tracking is best-effort only.
  }
}
