import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  LogOut,
  Upload,
  Link2,
  Trash2,
  Star,
  ArrowUp,
  ArrowDown,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  PlayCircle,
  ArrowLeft,
  Save,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { PROJECTS, type ProjectMediaItem } from '@/data/portfolio';

interface AuthMeResponse {
  authenticated: boolean;
  user: {
    email: string;
    name?: string;
    picture?: string;
    provider: 'google' | 'cloudflare-access';
  } | null;
  config: {
    googleConfigured: boolean;
    cloudflareAccessConfigured: boolean;
    r2Configured: boolean;
    adminEmail: string;
  };
}

const ERROR_MESSAGES: Record<string, string> = {
  oauth_not_configured:
    'Google OAuth no está configurado aún en las variables de entorno de Cloudflare Pages.',
  oauth_cancelled: 'Se canceló el inicio de sesión con Google.',
  invalid_state: 'La verificación de seguridad OAuth (state) expiró o no coincide. Intenta de nuevo.',
  token_exchange_failed: 'No se pudo completar el intercambio de token con Google.',
  unauthorized_email:
    'Acceso denegado: la cuenta de Google utilizada no coincide con el correo administrador autorizado.',
};

export default function AdminPanel() {
  const [loading, setLoading] = useState(true);
  const [auth, setAuth] = useState<AuthMeResponse | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(PROJECTS[0].id);
  const [mediaMap, setMediaMap] = useState<Record<string, ProjectMediaItem[]>>({});

  // File upload state
  const [file, setFile] = useState<File | null>(null);
  const [fileCaption, setFileCaption] = useState('');
  const [filePrimary, setFilePrimary] = useState(false);

  // External URL state
  const [externalUrl, setExternalUrl] = useState('');
  const [urlCaption, setUrlCaption] = useState('');
  const [urlPrimary, setUrlPrimary] = useState(false);

  // Caption draft edits
  const [captionDrafts, setCaptionDrafts] = useState<Record<string, string>>({});

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  async function loadAll() {
    setLoading(true);
    try {
      const [meRes, mediaRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/projects-media'),
      ]);

      if (meRes.ok) {
        const meData = (await meRes.json()) as AuthMeResponse;
        setAuth(meData);
      }

      if (mediaRes.ok) {
        const mediaData = (await mediaRes.json()) as {
          projects?: Record<string, ProjectMediaItem[]>;
        };
        if (mediaData.projects) {
          setMediaMap(mediaData.projects);
        }
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'No se pudo conectar con /api/auth/me. En desarrollo local usa `npx wrangler pages dev dist` para probar las Functions y R2.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errCode = params.get('error');
    if (errCode && ERROR_MESSAGES[errCode]) {
      setFeedback({ type: 'error', text: ERROR_MESSAGES[errCode] });
    }
    loadAll();
  }, []);

  const currentItems = mediaMap[selectedProjectId] || [];

  async function handleFileUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) {
      setFeedback({ type: 'error', text: 'Selecciona una imagen o video primero.' });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append('projectId', selectedProjectId);
      formData.append('file', file);
      formData.append('caption', fileCaption);
      formData.append('isPrimary', String(filePrimary));

      const res = await fetch('/api/admin/media', {
        method: 'POST',
        body: formData,
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        items?: ProjectMediaItem[];
      };

      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Error al subir archivo.' });
        return;
      }

      setMediaMap((prev) => ({
        ...prev,
        [selectedProjectId]: data.items || [],
      }));
      setFile(null);
      setFileCaption('');
      setFilePrimary(false);
      setFeedback({ type: 'success', text: 'Archivo subido y vinculado al proyecto.' });
    } catch {
      setFeedback({ type: 'error', text: 'Error de red al subir el archivo.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleExternalUrlAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!externalUrl.trim()) {
      setFeedback({ type: 'error', text: 'Ingresa una URL válida de YouTube, Loom, imagen o video.' });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: selectedProjectId,
          url: externalUrl.trim(),
          caption: urlCaption.trim(),
          isPrimary: urlPrimary,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        items?: ProjectMediaItem[];
      };

      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'No se pudo guardar el enlace.' });
        return;
      }

      setMediaMap((prev) => ({
        ...prev,
        [selectedProjectId]: data.items || [],
      }));
      setExternalUrl('');
      setUrlCaption('');
      setUrlPrimary(false);
      setFeedback({ type: 'success', text: 'Enlace multimedia agregado correctamente.' });
    } catch {
      setFeedback({ type: 'error', text: 'Error de red al guardar el enlace.' });
    } finally {
      setBusy(false);
    }
  }

  async function handlePatchItem(
    mediaId: string,
    patch: { isPrimary?: boolean; direction?: 'up' | 'down'; caption?: string }
  ) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/media', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: selectedProjectId,
          mediaId,
          ...patch,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        items?: ProjectMediaItem[];
      };
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'No se pudo actualizar.' });
        return;
      }
      setMediaMap((prev) => ({ ...prev, [selectedProjectId]: data.items || [] }));
      setFeedback({ type: 'success', text: 'Cambios guardados.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteItem(mediaId: string) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: selectedProjectId,
          mediaId,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        items?: ProjectMediaItem[];
      };
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'No se pudo eliminar.' });
        return;
      }
      setMediaMap((prev) => ({ ...prev, [selectedProjectId]: data.items || [] }));
      setFeedback({ type: 'success', text: 'Elemento eliminado.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    await loadAll();
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  // Unauthenticated view
  if (!auth?.authenticated) {
    return (
      <div className="max-w-lg mx-auto py-12 px-4">
        <Card className="shadow-lg">
          <CardHeader className="text-center pb-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <CardTitle className="text-xl">Panel Admin del Portafolio</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Acceso exclusivo para{' '}
              <span className="font-mono text-foreground">
                {auth?.config.adminEmail || 'jeffersonzambrano777@gmail.com'}
              </span>
            </p>
          </CardHeader>

          <CardContent className="space-y-4">
            {feedback && (
              <div
                className={`flex items-start gap-2.5 text-xs px-3.5 py-3 rounded-xl border ${
                  feedback.type === 'error'
                    ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700/50 text-red-700 dark:text-red-400'
                    : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700/50 text-green-700 dark:text-green-400'
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{feedback.text}</span>
              </div>
            )}

            <Button className="w-full" asChild>
              <a href="/api/auth/google">Continuar con Google OAuth</a>
            </Button>

            <div className="rounded-xl border border-border bg-secondary/40 p-3.5 space-y-2 text-xs">
              <p className="font-semibold text-foreground">Estado de integración en Cloudflare:</p>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Google OAuth 2.0</span>
                <Badge variant={auth?.config.googleConfigured ? 'success' : 'secondary'}>
                  {auth?.config.googleConfigured ? 'Configurado' : 'Pendiente env vars'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Cloudflare Zero Trust Access</span>
                <Badge variant={auth?.config.cloudflareAccessConfigured ? 'success' : 'secondary'}>
                  {auth?.config.cloudflareAccessConfigured ? 'Activo' : 'Opcional'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Bucket R2 (PORTFOLIO_MEDIA)</span>
                <Badge variant={auth?.config.r2Configured ? 'success' : 'secondary'}>
                  {auth?.config.r2Configured ? 'Conectado' : 'Pendiente binding'}
                </Badge>
              </div>
            </div>

            <div className="text-center pt-2">
              <a
                href="/"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Volver al portafolio
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-5 md:px-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="success">Sesión activa · {auth.user?.provider}</Badge>
            <span className="text-xs text-muted-foreground font-mono">{auth.user?.email}</span>
          </div>
          <h1 className="font-headline text-2xl font-bold text-foreground">
            Gestor Multimedia de Proyectos
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href="/">
              <ArrowLeft className="w-3.5 h-3.5" />
              Portafolio
            </a>
          </Button>
          {auth.user?.provider === 'google' && (
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-3.5 h-3.5" />
              Cerrar sesión
            </Button>
          )}
        </div>
      </div>

      {!auth.config.r2Configured && (
        <div className="flex items-start gap-2.5 text-xs bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 text-amber-800 dark:text-amber-300 px-4 py-3 rounded-xl">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            El binding R2 <code className="font-mono">PORTFOLIO_MEDIA</code> aún no está conectado
            en Cloudflare Pages. Créalo en{' '}
            <strong>Pages &gt; Settings &gt; Functions &gt; R2 bucket bindings</strong> para guardar
            archivos y enlaces.
          </span>
        </div>
      )}

      {feedback && (
        <div
          className={`flex items-center gap-2.5 text-xs px-4 py-3 rounded-xl border ${
            feedback.type === 'error'
              ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700/50 text-red-700 dark:text-red-400'
              : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700/50 text-green-700 dark:text-green-400'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Project Selector */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Selecciona un proyecto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {PROJECTS.map((proj) => {
              const count = (mediaMap[proj.id] || []).length;
              const active = proj.id === selectedProjectId;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    setSelectedProjectId(proj.id);
                    setFeedback(null);
                  }}
                  className={`w-full text-left rounded-xl p-3 border transition-all flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-primary/10 border-primary text-foreground'
                      : 'bg-background border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
                  }`}
                >
                  <span className="text-xs font-semibold line-clamp-2">{proj.title}</span>
                  <Badge variant={active ? 'default' : 'secondary'}>{count}</Badge>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Right: Uploader & Media Gallery */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Direct R2 file upload */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Upload className="w-4 h-4 text-primary" />
                  Subir imagen o video (R2)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleFileUpload} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="admin-file" className="text-xs">
                      Archivo (JPG, PNG, WebP, MP4, WebM)
                    </Label>
                    <Input
                      id="admin-file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="admin-file-cap" className="text-xs">
                      Descripción (opcional)
                    </Label>
                    <Input
                      id="admin-file-cap"
                      placeholder="Ej. Vista del dashboard en tiempo real"
                      value={fileCaption}
                      onChange={(e) => setFileCaption(e.target.value)}
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filePrimary}
                      onChange={(e) => setFilePrimary(e.target.checked)}
                      className="rounded border-input"
                    />
                    Usar como portada principal
                  </label>
                  <Button type="submit" size="sm" disabled={busy} className="w-full">
                    {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    Subir archivo
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* External URL / Embed */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-primary" />
                  Agregar enlace (YouTube / Loom / URL)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleExternalUrlAdd} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="admin-url" className="text-xs">
                      URL externa
                    </Label>
                    <Input
                      id="admin-url"
                      placeholder="https://youtube.com/watch?v=..."
                      value={externalUrl}
                      onChange={(e) => setExternalUrl(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="admin-url-cap" className="text-xs">
                      Descripción (opcional)
                    </Label>
                    <Input
                      id="admin-url-cap"
                      placeholder="Ej. Demo en vivo de 2 minutos"
                      value={urlCaption}
                      onChange={(e) => setUrlCaption(e.target.value)}
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={urlPrimary}
                      onChange={(e) => setUrlPrimary(e.target.checked)}
                      className="rounded border-input"
                    />
                    Usar como portada principal
                  </label>
                  <Button type="submit" variant="outline" size="sm" disabled={busy} className="w-full">
                    <Link2 className="w-3.5 h-3.5" />
                    Guardar enlace
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Existing items */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">
                Multimedia actual ({currentItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {currentItems.length === 0 ? (
                <p className="text-xs text-muted-foreground py-6 text-center">
                  Este proyecto aún no tiene imágenes o videos cargados. Mientras tanto, el modal
                  muestra su diagrama de flujo técnico automáticamente.
                </p>
              ) : (
                currentItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-border p-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center"
                  >
                    <div className="w-full sm:w-28 aspect-video rounded-lg overflow-hidden bg-secondary flex items-center justify-center shrink-0">
                      {item.type === 'image' ? (
                        <img
                          src={item.url}
                          alt={item.caption || 'Preview'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-1 text-primary text-[11px]">
                          {item.type === 'video' ? (
                            <PlayCircle className="w-5 h-5" />
                          ) : (
                            <ImageIcon className="w-5 h-5" />
                          )}
                          <span>{item.type}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 w-full space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={item.isPrimary ? 'default' : 'secondary'}>
                          {item.isPrimary ? 'Portada' : item.type}
                        </Badge>
                        <span className="text-[11px] font-mono text-muted-foreground truncate">
                          {item.url}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <Input
                          value={captionDrafts[item.id] ?? item.caption ?? ''}
                          onChange={(e) =>
                            setCaptionDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                          placeholder="Descripción del recurso…"
                          className="h-8 text-xs"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          onClick={() =>
                            handlePatchItem(item.id, {
                              caption: captionDrafts[item.id] ?? item.caption ?? '',
                            })
                          }
                        >
                          <Save className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="flex sm:flex-col gap-1 shrink-0">
                      <Button
                        type="button"
                        variant={item.isPrimary ? 'default' : 'outline'}
                        size="icon"
                        disabled={busy}
                        title="Marcar como portada"
                        onClick={() => handlePatchItem(item.id, { isPrimary: true })}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={busy || idx === 0}
                        title="Mover arriba"
                        onClick={() => handlePatchItem(item.id, { direction: 'up' })}
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={busy || idx === currentItems.length - 1}
                        title="Mover abajo"
                        onClick={() => handlePatchItem(item.id, { direction: 'down' })}
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        disabled={busy}
                        title="Eliminar"
                        onClick={() => handleDeleteItem(item.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
