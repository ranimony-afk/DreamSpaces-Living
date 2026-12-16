import { useCallback, useEffect, useState } from 'react';
import { BarChart3, ImagePlus, LogOut, Plus, Save, Trash2, X } from 'lucide-react';
import { supabase, hasSupabaseConfig } from './lib/supabase.js';
import './admin.css';

const SECTIONS = {
  products: {
    label: 'Products',
    table: 'products',
    image: 'image',
    alt: 'image_alt',
    fields: [
      ['title', 'Title', 'text', true],
      ['slug', 'Slug', 'text', true],
      ['category', 'Category', 'select', true, ['Portico', 'Pergola', 'Garden', 'Interiors']],
      ['country', 'Market', 'select', true, ['IN', 'INTL']],
      ['store', 'Store', 'text', true],
      ['affiliate_url', 'Affiliate URL', 'url', true],
      ['note', 'Short note', 'textarea', true],
      ['tags', 'Tags (comma-separated)', 'list'],
    ],
  },
  gallery: {
    label: 'Gallery',
    table: 'gallery_items',
    pinImage: true,
    image: 'image',
    alt: 'image_alt',
    fields: [
      ['title', 'Title', 'text', true],
      ['slug', 'Slug', 'text', true],
      ['category', 'Category', 'select', true, ['Portico', 'Pergola', 'Garden', 'Interiors']],
      ['style', 'Style', 'text', true],
      ['space_type', 'Space type', 'text', true],
      ['caption', 'Caption', 'textarea', true],
      ['tips', 'Tips (one per line)', 'lines'],
      ['product_ids', 'Related product slugs (comma-separated)', 'list'],
    ],
  },
  posts: {
    label: 'Posts',
    table: 'posts',
    pinImage: true,
    image: 'cover',
    alt: 'cover_alt',
    fields: [
      ['title', 'Title', 'text', true],
      ['slug', 'Slug', 'text', true],
      ['category', 'Category', 'select', true, ['Portico', 'Pergola', 'Garden', 'Interiors']],
      ['excerpt', 'Excerpt', 'textarea', true],
      ['body_markdown', 'Body (Markdown)', 'textarea', true],
      ['published_at', 'Publish date', 'date'],
    ],
  },
  reels: {
    label: 'Reels',
    table: 'reels',
    image: 'thumbnail',
    alt: 'thumbnail_alt',
    fields: [
      ['title', 'Title', 'text', true],
      ['slug', 'Slug', 'text', true],
      ['category', 'Category', 'select', false, ['Portico', 'Pergola', 'Garden', 'Interiors']],
      ['embed_url', 'Video / embed URL', 'url', true],
    ],
  },
};

const EMPTY_ANALYTICS = { products: [], sources: [], countries: [] };
const EMPTY_FORM = {
  products: {
    category: 'Garden',
    country: 'IN',
    price: 'check latest price',
    tags: [],
    tracking_ids: {},
  },
  gallery: { category: 'Garden', tips: [], product_ids: [] },
  posts: { category: 'Garden', published_at: null },
  reels: { category: 'Garden' },
};

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function compressImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (file.size > 30 * 1024 * 1024) throw new Error('Choose an image smaller than 30 MB.');
  const bitmap = await createImageBitmap(file);
  const maxDimension = 1920;
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) {
    bitmap.close();
    throw new Error('This browser could not prepare the image.');
  }
  const limit = 8 * 1024 * 1024;
  try {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (result) => (result ? resolve(result) : reject(new Error('Image compression failed.'))),
          'image/webp',
          Math.max(0.42, 0.82 - attempt * 0.08),
        );
      });
      if (blob.size <= limit) return blob;
      canvas.width = Math.max(1, Math.floor(canvas.width * 0.82));
      canvas.height = Math.max(1, Math.floor(canvas.height * 0.82));
    }
  } finally {
    bitmap.close();
  }
  throw new Error('This image could not be compressed below the 8 MB upload limit.');
}

async function composePinImage(file, title) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 1500;
  const context = canvas.getContext('2d');
  if (!context) {
    bitmap.close();
    throw new Error('This browser could not prepare the Pinterest artwork.');
  }
  const scale = Math.max(canvas.width / bitmap.width, canvas.height / bitmap.height);
  const cropWidth = canvas.width / scale;
  const cropHeight = canvas.height / scale;
  const cropX = (bitmap.width - cropWidth) / 2;
  const cropY = (bitmap.height - cropHeight) / 2;
  context.drawImage(bitmap, cropX, cropY, cropWidth, cropHeight, 0, 0, 1000, 1500);
  bitmap.close();

  const gradient = context.createLinearGradient(0, 760, 0, 1500);
  gradient.addColorStop(0, 'rgba(20, 35, 29, 0)');
  gradient.addColorStop(0.42, 'rgba(20, 35, 29, 0.78)');
  gradient.addColorStop(1, 'rgba(20, 35, 29, 0.93)');
  context.fillStyle = gradient;
  context.fillRect(0, 700, 1000, 800);
  context.fillStyle = '#efd0b0';
  context.fillRect(82, 1040, 72, 5);
  context.fillStyle = '#fffaf1';
  context.font = '600 25px Arial, sans-serif';
  context.letterSpacing = '5px';
  context.fillText('DREAMSPACES LIVING', 82, 990);
  context.font = '600 66px Georgia, serif';
  context.letterSpacing = '0px';
  const words = String(title || 'A thoughtful idea').split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && context.measureText(candidate).width > 825) {
      lines.push(current);
      current = word;
    } else current = candidate;
  }
  if (current) lines.push(current);
  const displayLines = lines.slice(0, 4);
  displayLines.forEach((line, index) => context.fillText(line, 82, 1150 + index * 78));
  context.fillStyle = '#f6f0e6';
  context.font = '400 22px Arial, sans-serif';
  context.fillText('HOME  ·  GARDEN  ·  LIVING', 82, 1430);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Pinterest artwork export failed.'))),
      'image/webp',
      0.88,
    );
  });
}

function normalizedDraft(section, record) {
  const draft = record ? { ...record } : { ...EMPTY_FORM[section] };
  for (const [key, , type] of SECTIONS[section].fields) {
    if (type === 'list' && Array.isArray(draft[key])) draft[key] = draft[key].join(', ');
    if (type === 'lines' && Array.isArray(draft[key])) draft[key] = draft[key].join('\n');
    if (type === 'date' && draft[key]) draft[key] = String(draft[key]).slice(0, 10);
  }
  return draft;
}

function toRecord(section, draft) {
  const schema = SECTIONS[section];
  const record = { ...draft };
  for (const [key, , type] of schema.fields) {
    if (type === 'list')
      record[key] = String(record[key] || '')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean);
    if (type === 'lines')
      record[key] = String(record[key] || '')
        .split('\n')
        .map((value) => value.trim())
        .filter(Boolean);
    if (type === 'date')
      record[key] = record[key] ? new Date(`${record[key]}T12:00:00`).toISOString() : null;
  }
  record[schema.alt] = String(record[schema.alt] || '').trim();
  record[section === 'posts' ? 'cover' : section === 'reels' ? 'thumbnail' : 'image'] =
    record[schema.image] || '';
  if (section === 'products') {
    record.price = 'check latest price';
    record.tracking_ids = record.tracking_ids || {};
  }
  if (section === 'reels' && !record.category) record.category = null;
  const placeholderField = {
    products: 'image_is_placeholder',
    gallery: 'image_is_placeholder',
    posts: 'cover_is_placeholder',
    reels: 'thumbnail_is_placeholder',
  }[section];
  if (record[schema.image]?.includes('/storage/v1/object/public/site-images/')) {
    record[placeholderField] = false;
  }
  if (section === 'posts' && record.published && !record.published_at)
    record.published_at = new Date().toISOString();
  delete record.id;
  delete record.created_at;
  delete record.updated_at;
  return record;
}

function Field({ field, value, onChange }) {
  const [key, label, type, required, options] = field;
  const common = {
    id: `admin-${key}`,
    value: value ?? '',
    required: Boolean(required),
    onChange: (event) => onChange(key, event.target.value),
  };
  return (
    <label
      className={`admin-field ${type === 'textarea' ? 'admin-field-wide' : ''}`}
      htmlFor={common.id}
    >
      <span>
        {label}
        {required ? ' *' : ''}
      </span>
      {type === 'textarea' ? (
        <textarea {...common} rows={key === 'body_markdown' ? 12 : 4} />
      ) : null}
      {type === 'select' ? (
        <select {...common}>
          {!required && <option value="">None</option>}
          {options.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      ) : null}
      {['text', 'url', 'date', 'list', 'lines'].includes(type) ? (
        <input
          {...common}
          type={type === 'url' ? 'url' : type === 'date' ? 'date' : 'text'}
          placeholder={
            type === 'list' ? 'Separate with commas' : type === 'lines' ? 'One item per line' : ''
          }
        />
      ) : null}
    </label>
  );
}

function AdminEditor({ section, record, onClose, onSaved }) {
  const schema = SECTIONS[section];
  const [draft, setDraft] = useState(() => normalizedDraft(section, record));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const setValue = (key, value) => {
    setDraft((current) => {
      const next = { ...current, [key]: value };
      if (key === 'title' && !record) next.slug = makeSlug(value);
      return next;
    });
  };

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!String(draft[schema.alt] || '').trim()) {
      setError('Add descriptive alt text before uploading an image.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('Preparing image…');
    try {
      const blob = await compressImage(file);
      const pinBlob = schema.pinImage ? await composePinImage(file, draft.title) : null;
      const base = makeSlug(draft.slug || draft.title || section) || 'image';
      const assetId = crypto.randomUUID();
      const path = `${section}/${base}-${assetId}.webp`;
      const storage = supabase.storage.from('site-images');
      const uploads = [
        storage.upload(path, blob, {
          contentType: 'image/webp',
          cacheControl: '31536000',
          upsert: false,
        }),
      ];
      const pinPath = schema.pinImage ? `pins/${section}/${base}-${assetId}-1000x1500.webp` : null;
      if (pinPath)
        uploads.push(
          storage.upload(pinPath, pinBlob, {
            contentType: 'image/webp',
            cacheControl: '31536000',
            upsert: false,
          }),
        );
      const results = await Promise.all(uploads);
      const failedUpload = results.find((result) => result.error)?.error;
      if (failedUpload) throw failedUpload;
      const { data } = storage.getPublicUrl(path);
      setValue(schema.image, data.publicUrl);
      if (pinPath) {
        const pin = storage.getPublicUrl(pinPath);
        setValue('pin_image_url', pin.data.publicUrl);
      }
      setValue(
        {
          products: 'image_is_placeholder',
          gallery: 'image_is_placeholder',
          posts: 'cover_is_placeholder',
          reels: 'thumbnail_is_placeholder',
        }[section],
        false,
      );
      setNotice(`Image uploaded and compressed (${Math.round(blob.size / 1024)} KB).`);
    } catch (uploadError) {
      setError(uploadError.message || 'Image upload failed.');
      setNotice('');
    } finally {
      setBusy(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    if (!String(draft[schema.alt] || '').trim()) {
      setError('Alt text is required for every content image.');
      return;
    }
    if (!String(draft[schema.image] || '').trim()) {
      setError('Upload or provide an image URL before saving.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const payload = toRecord(section, draft);
      const query = record
        ? supabase.from(schema.table).update(payload).eq('id', record.id)
        : supabase.from(schema.table).insert(payload);
      const { error: saveError } = await query;
      if (saveError) throw saveError;
      onSaved();
    } catch (saveError) {
      setError(saveError.message || 'Could not save this item.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="admin-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className="admin-editor"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-editor-title"
      >
        <div className="admin-editor-head">
          <div>
            <span className="admin-kicker">{schema.label}</span>
            <h2 id="admin-editor-title">{record ? 'Edit item' : 'New item'}</h2>
          </div>
          <button
            className="admin-icon-button"
            type="button"
            onClick={onClose}
            aria-label="Close editor"
          >
            <X size={19} />
          </button>
        </div>
        <form onSubmit={save}>
          <div className="admin-form-grid">
            {schema.fields.map((field) => (
              <Field key={field[0]} field={field} value={draft[field[0]]} onChange={setValue} />
            ))}
            <label className="admin-field" htmlFor={`admin-${schema.alt}`}>
              <span>Image alt text *</span>
              <input
                id={`admin-${schema.alt}`}
                required
                value={draft[schema.alt] || ''}
                onChange={(event) => setValue(schema.alt, event.target.value)}
                maxLength={250}
              />
            </label>
            <label className="admin-field admin-field-wide" htmlFor={`admin-${schema.image}`}>
              <span>Image URL *</span>
              <input
                id={`admin-${schema.image}`}
                required
                type="url"
                value={draft[schema.image] || ''}
                onChange={(event) => setValue(schema.image, event.target.value)}
              />
            </label>
            <div className="admin-upload admin-field-wide">
              {draft[schema.image] && (
                <img
                  className="admin-upload-preview"
                  src={draft[schema.image]}
                  alt={draft[schema.alt] || 'Image preview'}
                />
              )}
              <label className="admin-upload-button">
                <ImagePlus size={17} /> Upload / replace image
                <input type="file" accept="image/*" onChange={upload} disabled={busy} />
              </label>
              <small>
                Images are resized to at most 1920px and compressed to WebP before upload.
              </small>
            </div>
            {schema.pinImage && (
              <div className="admin-field admin-field-wide">
                <label htmlFor="admin-pin-image-url">
                  <span>Pinterest image URL (1000 × 1500)</span>
                </label>
                <input
                  id="admin-pin-image-url"
                  type="url"
                  value={draft.pin_image_url || ''}
                  onChange={(event) => setValue('pin_image_url', event.target.value)}
                />
                {draft.pin_image_url && (
                  <img
                    className="admin-pin-preview"
                    src={draft.pin_image_url}
                    alt="Pinterest artwork preview"
                  />
                )}
                <small>
                  Uploading the cover automatically creates and uploads a 2:3 pin graphic. If none
                  is saved yet, the site crops the cover for Pinterest.
                </small>
              </div>
            )}
            <label className="admin-publish admin-field-wide">
              <input
                type="checkbox"
                checked={Boolean(draft.published)}
                onChange={(event) => setValue('published', event.target.checked)}
              />
              <span>
                <strong>Published</strong>
                <small>Published items are visible on the public site.</small>
              </span>
            </label>
          </div>
          {error && (
            <p className="admin-message admin-error" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="admin-message" role="status">
              {notice}
            </p>
          )}
          <div className="admin-editor-actions">
            <button className="admin-secondary" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="admin-primary" type="submit" disabled={busy}>
              <Save size={16} /> {busy ? 'Saving…' : 'Save item'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function AnalyticsPanel() {
  const [analytics, setAnalytics] = useState(EMPTY_ANALYTICS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase.rpc('admin_affiliate_analytics');
    if (queryError) setError(queryError.message);
    else setAnalytics({ ...EMPTY_ANALYTICS, ...(data || {}) });
    setLoading(false);
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);
  return (
    <div className="admin-analytics">
      <div className="admin-page-heading">
        <div>
          <span className="admin-kicker">Last 30 days</span>
          <h2>Affiliate analytics</h2>
        </div>
        <button className="admin-secondary" type="button" onClick={load}>
          Refresh
        </button>
      </div>
      {error && (
        <p className="admin-message admin-error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p className="admin-empty">Loading analytics…</p>
      ) : (
        <div className="admin-analytics-grid">
          {[
            ['Clicks by product', analytics.products],
            ['Clicks by source', analytics.sources],
            ['Clicks by country', analytics.countries],
          ].map(([heading, rows]) => (
            <section className="admin-panel" key={heading}>
              <h3>{heading}</h3>
              {rows.length ? (
                <ol className="admin-stats-list">
                  {rows.map((row) => (
                    <li key={row.label}>
                      <span>{row.label}</span>
                      <strong>{Number(row.clicks).toLocaleString()}</strong>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="admin-empty">No clicks in this period.</p>
              )}
            </section>
          ))}
        </div>
      )}
      <p className="admin-footnote">
        Counts use click events recorded during the previous 30 days.
      </p>
    </div>
  );
}

export default function Admin() {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(!hasSupabaseConfig);
  const [authorized, setAuthorized] = useState(null);
  const [activeTab, setActiveTab] = useState('products');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editor, setEditor] = useState(null);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session);
        setAuthReady(true);
      })
      .catch(() => setAuthReady(true));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    async function checkAllowlist() {
      if (!session?.user) {
        setAuthorized(null);
        return;
      }
      const { data, error: membershipError } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', session.user.id)
        .maybeSingle();
      if (!active) return;
      if (membershipError || !data) {
        setAuthorized(false);
        await supabase.auth.signOut();
      } else setAuthorized(true);
    }
    checkAllowlist();
    return () => {
      active = false;
    };
  }, [session]);

  const loadRows = useCallback(async () => {
    if (activeTab === 'analytics' || !authorized) return;
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase
      .from(SECTIONS[activeTab].table)
      .select('*')
      .order('updated_at', { ascending: false });
    if (queryError) setError(queryError.message);
    else setRows(data || []);
    setLoading(false);
  }, [activeTab, authorized]);
  useEffect(() => {
    const timer = window.setTimeout(() => loadRows(), 0);
    return () => window.clearTimeout(timer);
  }, [loadRows]);

  async function sendMagicLink(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    const { error: authError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/admin`, shouldCreateUser: false },
    });
    if (authError) setError(authError.message);
    else
      setMessage(
        'Check your inbox for a secure sign-in link. Only allowlisted admin accounts can enter.',
      );
  }

  async function removeRecord(record) {
    if (!window.confirm(`Delete “${record.title}”? This cannot be undone.`)) return;
    const { error: deleteError } = await supabase
      .from(SECTIONS[activeTab].table)
      .delete()
      .eq('id', record.id);
    if (deleteError) setError(deleteError.message);
    else loadRows();
  }

  async function signOut() {
    await supabase.auth.signOut();
    setAuthorized(null);
  }

  if (!hasSupabaseConfig)
    return (
      <AdminFrame>
        <div className="admin-auth-card">
          <h1>Admin</h1>
          <p>
            Supabase is not configured. Add the public Supabase URL and anon key to enable admin
            sign-in.
          </p>
        </div>
      </AdminFrame>
    );
  if (!authReady || (session && authorized === null))
    return (
      <AdminFrame>
        <p className="admin-loading">Checking secure admin access…</p>
      </AdminFrame>
    );
  if (!session || !authorized)
    return (
      <AdminFrame>
        <form className="admin-auth-card" onSubmit={sendMagicLink}>
          <span className="admin-kicker">DreamSpaces Living</span>
          <h1>Admin sign in</h1>
          <p>
            Use an email address already listed in <code>admin_users</code>. We’ll send a one-time
            sign-in link.
          </p>
          <label className="admin-field" htmlFor="admin-email">
            <span>Email address</span>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          {error && (
            <p className="admin-message admin-error" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="admin-message" role="status">
              {message}
            </p>
          )}
          <button className="admin-primary" type="submit">
            Send magic link
          </button>
          <a className="admin-back-link" href="/">
            ← Back to site
          </a>
        </form>
      </AdminFrame>
    );

  return (
    <AdminFrame>
      <div className="admin-dashboard">
        <header className="admin-topbar">
          <div>
            <span className="admin-kicker">DreamSpaces Living</span>
            <h1>Content admin</h1>
          </div>
          <div>
            <span className="admin-user-email">{session.user.email}</span>
            <button className="admin-secondary" type="button" onClick={signOut}>
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </header>
        <nav className="admin-tabs" aria-label="Admin sections">
          {Object.entries(SECTIONS).map(([key, section]) => (
            <button
              type="button"
              key={key}
              className={activeTab === key ? 'active' : ''}
              onClick={() => {
                setActiveTab(key);
                setError('');
              }}
            >
              {section.label}
            </button>
          ))}
          <button
            type="button"
            className={activeTab === 'analytics' ? 'active' : ''}
            onClick={() => {
              setActiveTab('analytics');
              setError('');
            }}
          >
            <BarChart3 size={15} /> Analytics
          </button>
        </nav>
        {activeTab === 'analytics' ? (
          <AnalyticsPanel />
        ) : (
          <section className="admin-list-view">
            <div className="admin-page-heading">
              <div>
                <span className="admin-kicker">Manage content</span>
                <h2>{SECTIONS[activeTab].label}</h2>
              </div>
              <button
                className="admin-primary"
                type="button"
                onClick={() => setEditor({ section: activeTab, record: null })}
              >
                <Plus size={17} /> New{' '}
                {
                  {
                    products: 'product',
                    gallery: 'gallery item',
                    posts: 'post',
                    reels: 'reel',
                  }[activeTab]
                }
              </button>
            </div>
            {error && (
              <p className="admin-message admin-error" role="alert">
                {error}
              </p>
            )}
            {loading ? (
              <p className="admin-empty">Loading content…</p>
            ) : rows.length ? (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Content</th>
                      <th>Status</th>
                      <th>Updated</th>
                      <th>
                        <span className="admin-visually-hidden">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <div className="admin-row-title">
                            {row[SECTIONS[activeTab].image] && (
                              <img src={row[SECTIONS[activeTab].image]} alt="" />
                            )}
                            {row.title}
                            <small>/{row.slug}</small>
                          </div>
                        </td>
                        <td>
                          <span className={`admin-status ${row.published ? 'published' : ''}`}>
                            {row.published ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td>{new Date(row.updated_at || row.created_at).toLocaleDateString()}</td>
                        <td className="admin-actions">
                          <button
                            type="button"
                            className="admin-secondary"
                            onClick={() => setEditor({ section: activeTab, record: row })}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="admin-icon-button danger"
                            aria-label={`Delete ${row.title}`}
                            onClick={() => removeRecord(row)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="admin-empty">No items here yet. Create your first one.</p>
            )}
          </section>
        )}
        {editor && (
          <AdminEditor
            section={editor.section}
            record={editor.record}
            onClose={() => setEditor(null)}
            onSaved={() => {
              setEditor(null);
              loadRows();
            }}
          />
        )}
      </div>
    </AdminFrame>
  );
}

function AdminFrame({ children }) {
  return (
    <main className="admin-shell">
      <a className="admin-home-link" href="/">
        DreamSpaces Living <span>· Admin</span>
      </a>
      {children}
      <p className="admin-security-note">
        Private editorial workspace · Admin access is allowlist protected
      </p>
    </main>
  );
}
