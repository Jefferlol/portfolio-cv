export interface R2Range {
  offset?: number;
  length?: number;
  suffix?: number;
}

export interface R2HTTPMetadata {
  contentType?: string;
  contentDisposition?: string;
  cacheControl?: string;
}

export interface R2Object {
  key: string;
  size: number;
  etag: string;
  httpEtag?: string;
  httpMetadata?: R2HTTPMetadata;
  range?: R2Range;
}

export interface R2ObjectBody extends R2Object {
  body: ReadableStream<Uint8Array>;
  text(): Promise<string>;
  json<T = unknown>(): Promise<T>;
  arrayBuffer(): Promise<ArrayBuffer>;
}

export interface R2GetOptions {
  range?: R2Range;
}

export interface R2PutOptions {
  httpMetadata?: R2HTTPMetadata;
  customMetadata?: Record<string, string>;
}

export interface R2Bucket {
  get(key: string, options?: R2GetOptions): Promise<R2ObjectBody | null>;
  put(
    key: string,
    value: ReadableStream<Uint8Array> | ArrayBuffer | ArrayBufferView | string | Blob,
    options?: R2PutOptions
  ): Promise<R2Object | null>;
  delete(keys: string | string[]): Promise<void>;
}

export interface EmailSenderBinding {
  send(message: unknown): Promise<unknown>;
}

export interface AssetsBinding {
  fetch(request: Request | URL | string): Promise<Response>;
}

export interface EdgeEnv {
  // Workers Static Assets
  ASSETS?: AssetsBinding;

  // Contact & Alerts
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  TO_EMAIL?: string;
  FROM_EMAIL?: string;
  FROM_NAME?: string;
  CONTACT_EMAIL?: EmailSenderBinding;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  CONTACT_WEBHOOK_URL?: string;

  // Admin Auth (Google OAuth + Cloudflare Zero Trust Access)
  ADMIN_EMAIL?: string;
  ADMIN_SESSION_SECRET?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  CF_ACCESS_TEAM_DOMAIN?: string;
  CF_ACCESS_AUD?: string;

  // R2 Media Storage
  PORTFOLIO_MEDIA?: R2Bucket;
}

export interface PagesFunctionContext {
  request: Request;
  env: EdgeEnv;
  params?: Record<string, string | string[]>;
}

export interface ProjectMediaItem {
  id: string;
  projectId: string;
  type: 'image' | 'video' | 'embed';
  url: string;
  r2Key?: string;
  caption?: string;
  isPrimary?: boolean;
  createdAt: string;
}

export interface MediaManifest {
  updatedAt: string;
  projects: Record<string, ProjectMediaItem[]>;
}
