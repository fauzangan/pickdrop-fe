// Mirrors the backend M22 notification-templates DTO (toTemplateDTO). The type set
// is a fixed enum (one row per NotificationType) — no create/delete, only edit + preview.
export type NotificationType =
  | "BOOKING_CREATED"
  | "PAYMENT_SUCCESS"
  | "DRIVER_ASSIGNED"
  | "BOOKING_COMPLETED"
  | "BOOKING_CANCELLED";

export interface NotificationTemplate {
  id: number;
  type: NotificationType;
  subject: string;
  bodyHtml: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// PATCH /notification-templates/:id — all fields optional (partial), but the editor
// form always sends the full set since it represents the whole template.
export interface UpdateTemplatePayload {
  subject?: string;
  bodyHtml?: string;
  isActive?: boolean;
}

// POST /notification-templates/preview
export interface PreviewTemplatePayload {
  subject: string;
  bodyHtml: string;
  variables?: Record<string, string>;
}

export interface PreviewResult {
  subject: string;
  bodyHtml: string;
  bodyText: string;
}
