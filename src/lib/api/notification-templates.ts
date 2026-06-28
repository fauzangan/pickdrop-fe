import { apiFetch } from "./client";
import type {
  NotificationTemplate,
  UpdateTemplatePayload,
  PreviewTemplatePayload,
  PreviewResult,
} from "@/types/notification-templates";
import type { Paginated, PageParams } from "@/types/pagination";

// Backend wraps responses in a { data } envelope.
interface ApiData<T> {
  data: T;
}

export async function listTemplates(params: PageParams = {}): Promise<Paginated<NotificationTemplate>> {
  const search = new URLSearchParams();
  if (params.page) search.set("page", String(params.page));
  if (params.pageSize) search.set("pageSize", String(params.pageSize));
  const qs = search.toString();
  return apiFetch<Paginated<NotificationTemplate>>(`/notification-templates${qs ? `?${qs}` : ""}`);
}

export async function getTemplate(id: number): Promise<NotificationTemplate> {
  const res = await apiFetch<ApiData<NotificationTemplate>>(`/notification-templates/${id}`);
  return res.data;
}

export async function updateTemplate(
  id: number,
  payload: UpdateTemplatePayload,
): Promise<NotificationTemplate> {
  const res = await apiFetch<ApiData<NotificationTemplate>>(`/notification-templates/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function previewTemplate(payload: PreviewTemplatePayload): Promise<PreviewResult> {
  const res = await apiFetch<ApiData<PreviewResult>>("/notification-templates/preview", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}
