export type Namespace = {
  name: string;
  created_at: string | null;
  labels: Record<string, string>;
};

export type AuditEvent = {
  id: number;
  created_at: string;
  user_id: string | null;
  user_email: string | null;
  namespace: string | null;
  action: string;
  resource: string | null;
  message: string | null;
  meta: Record<string, unknown> | null;
};

