import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Heart,
  Instagram,
  Menu,
  Pin,
  ShoppingBag,
  Sprout,
  X,
} from 'lucide-react';
import { categories, photos } from './content/index.js';
import { useContentPage } from './content/useContentPage.js';
import { PinButton, pinterestImageUrl } from './pinterest.jsx';
import InstagramFeed from './instagram.jsx';
import './detail-pages.css';
import ResponsiveImage from './responsive-image.jsx';

const ContentDetail = lazy(() => import('./content-detail.jsx'));
const Admin = lazy(() => import('./admin.jsx'));
const Legal = lazy(() => import('./legal.jsx'));

const socials = ['Instagram', 'Facebook', 'Pinterest'];
const SKELETON_KEYS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const COUNTRY_STORAGE_KEY = 'dreamspaces-country';
function readSavedCountry() {
  if (typeof window === 'undefined') return null;
  try {
    const saved = window.localStorage.getItem(COUNTRY_STORAGE_KEY);
    return saved === 'IN' || saved === 'INTL' ? saved : null;
  } catch {
    return null;
  }
}
function saveCountry(country) {
  try {
    window.localStorage.setItem(COUNTRY_STORAGE_KEY, country);
  } catch {
    // The switch still works for this visit if storage is unavailable.
  }
}
const Image = ResponsiveImage;
function ContentStatus({ message }) {
  return message ? (
    <div className="content-fallback wrap" role="status">
      {message}
    </div>
  ) : null;
}
function ContentSkeleton({ kind, count = 4 }) {
  return (
    <div
      className={`data-skeleton-grid data-skeleton-${kind}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading content"
    >
      {SKELETON_KEYS.slice(0, count).map((key) => (
        <div className="data-skeleton-card" key={`${kind}-${key}`}>
          <span />
          <i />
          <i />
        </div>
      ))}
    </div>
  );
}
function Pagination({ page, totalCount, pageSize, onChange }) {
  const totalPages = Math.ceil(totalCount / pageSize);
  if (totalPages < 2) return null;
  return (
    <nav className="content-pagination" aria-label="Content pages">
      <button type="button" disabled={page === 0} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page + 1} of {totalPages}
      </span>
      <button type="button" disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}
function Logo({ reverse = false }) {
  return (
    <a
      className={`brand ${reverse ? 'brand-reversed' : ''}`}
      href="/"
      aria-label="DreamSpaces Living home"
    >
      <svg viewBox="0 0 58 58" aria-hidden="true">
        <path
          d="M8 51V28a21 21 0 0 1 42 0v23"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <circle cx="29" cy="13" r="5" fill="#c9835a" />
        <path
          d="M29 47V30m0 10c-8 0-11-4-11-9 7 0 11 3 11 9Zm0-5c0-7 5-11 11-11 0 7-4 11-11 11Z"
          fill="currentColor"
        />
      </svg>
      <span>
        <b>DreamSpaces</b>
        <small>L I V I N G</small>
      </span>
    </a>
  );
}
function SocialIcon({ name }) {
  const I = name === 'Instagram' ? Instagram : name === 'Pinterest' ? Pin : null;
  return I ? <I size={16} /> : <span className="fb-icon">f</span>;
}
function shareUrl(source) {
  const url = new URL(location.href);
  url.searchParams.set('utm_source', source);
  return url.toString();
}
function contentSlug(item) {
  return (
    item.slug ||
    (item.title || 'idea')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  );
}
function ShareButtons({ title, image, pinImage }) {
  return (
    <div className="share-row">
      <b>PASS IT ON</b>
      <button
        type="button"
        onClick={() =>
          window.open(
            `https://wa.me/?text=${encodeURIComponent(`${title} ${shareUrl('site')}`)}`,
            '_blank',
            'noopener,noreferrer',
          )
        }
      >
        WhatsApp
      </button>
      <button
        type="button"
        onClick={() =>
          window.open(
            `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl('facebook'))}`,
            '_blank',
            'noopener,noreferrer',
          )
        }
      >
        Facebook
      </button>
      <PinButton title={title} image={image} pinImage={pinImage} />
    </div>
  );
}
function Button({ children, href, onClick, outline = false }) {
  return href ? (
    <a className={`button ${outline ? 'button-outline' : ''}`} href={href} onClick={onClick}>
      {children}
      <ArrowUpRight size={16} />
    </a>
  ) : (
    <button className={`button ${outline ? 'button-outline' : ''}`} onClick={onClick}>
      {children}
      <ArrowRight size={16} />
    </button>
  );
}
function Header({ path, go }) {
  const [open, setOpen] = useState(false);
  const links = [
    ['Inspiration', '/gallery'],
    ['Reels', '/reels'],
    ['Guides', '/guides'],
    ['Our story', '/about'],
  ];
  return (
    <>
      <div className="disclosure-bar">
        Affiliate links may earn us a commission at no extra cost to you.{' '}
        <a href="/disclosure">Read disclosure</a>
      </div>
      <header className="header">
        <div className="header-inner">
          <Logo />
          <nav className={`nav ${open ? 'nav-open' : ''}`}>
            {links.map(([name, url]) => (
              <a
                className={path === url ? 'active' : ''}
                href={url}
                key={url}
                onClick={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  go(url);
                }}
              >
                {name}
              </a>
            ))}
            <a
              className="nav-shop"
              href="/shop"
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
                go('/shop');
              }}
            >
              <ShoppingBag size={15} /> Shop picks
            </a>
          </nav>
          <button
            className="menu-button"
            aria-label="Toggle navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}
function Heading({ eyebrow, title, description, action }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
function CategoryTile({ item, go }) {
  return (
    <div className="category-tile">
      <a
        className="tile-link"
        href={item.path}
        onClick={(e) => {
          e.preventDefault();
          go(item.path);
        }}
      >
        <Image src={item.image} alt={`${item.name} design inspiration`} />
        <span className="tile-scrim" />
        <span className="tile-copy">
          <small>{item.label}</small>
          <b>{item.name}</b>
        </span>
        <span className="tile-arrow">
          <ArrowUpRight size={18} />
        </span>
      </a>
      <PinButton title={`${item.name} inspiration`} image={item.image} />
    </div>
  );
}
function Newsletter() {
  const confirmation = new URLSearchParams(location.search).get('newsletter');
  const [status, setStatus] = useState(() =>
    ['confirmed', 'unsubscribed', 'invalid'].includes(confirmation) ? confirmation : 'idle',
  );
  const [message, setMessage] = useState('');
  const [error, setError] = useState(
    confirmation === 'invalid' ? 'That link is invalid or has already expired.' : '',
  );
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!confirmation) return;
    const url = new URL(location.href);
    url.searchParams.delete('newsletter');
    history.replaceState({}, '', url.toString());
    document.getElementById('newsletter')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [confirmation]);

  async function submitNewsletter(event) {
    event.preventDefault();
    setError('');
    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get('email') || '').trim();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }

    setSending(true);
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website: formData.get('website') || '' }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(result.error || 'We could not submit your signup. Please try again.');
      setMessage(result.message || 'Check your inbox for a confirmation link.');
      setStatus('pending');
      form.reset();
    } catch (submitError) {
      setError(submitError.message || 'We could not submit your signup. Please try again.');
    } finally {
      setSending(false);
    }
  }

  const confirmationMessage = {
    confirmed: 'Thank you — your email is confirmed. You are subscribed.',
    unsubscribed: 'You have been unsubscribed and your address has been removed.',
    pending: message,
  }[status];

  return (
    <section className="newsletter" id="newsletter">
      <div className="newsletter-icon">
        <Sprout />
      </div>
      <span className="eyebrow">A LETTER FROM DREAMSPACES</span>
      <h2>A softer note for your inbox.</h2>
      <p>
        Fresh ideas for home, garden and the life in between. Only when we have something lovely to
        share.
      </p>
      {confirmationMessage ? (
        <div className="success-msg" role="status">
          <Check size={17} /> {confirmationMessage}
        </div>
      ) : (
        <form className="email-form" onSubmit={submitNewsletter}>
          <label className="sr-only" htmlFor="news-email">
            Email address
          </label>
          <input
            id="news-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            placeholder="Your email address"
            disabled={sending}
          />
          <div className="form-honeypot" aria-hidden="true">
            <label htmlFor="newsletter-website">Leave this field blank</label>
            <input id="newsletter-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <button type="submit" disabled={sending}>
            {sending ? 'Sending…' : 'Join us'} <ArrowRight size={16} />
          </button>
        </form>
      )}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <small>
        We use your email only for this newsletter. You are not subscribed until you confirm. See
        our <a href="/privacy">privacy policy</a>; every email includes an unsubscribe link.
      </small>
    </section>
  );
}
function Home({ go }) {
  const latest = useContentPage('gallery', { page: 0, pageSize: 3 });
  return (
    <>
      <main>
        <section className="hero">
          <Image
            src={photos.hero}
            alt="Warm, sunlit modern living space with natural textures"
            width={1920}
            height={1080}
            sizes="100vw"
            eager
          />
          <PinButton title="Sunlit home inspiration" image={photos.hero} />
          <div className="hero-overlay" />
          <div className="hero-content">
            <span className="eyebrow light">
              <Sprout size={15} /> THE ART OF FEELING AT HOME
            </span>
            <h1>
              Design your dream.
              <br />
              <em>Live beautifully.</em>
            </h1>
            <p>
              Considered ideas for the spaces that make a life — from the welcome at your front door
              to the garden beyond it.
            </p>
            <div className="hero-actions">
              <Button
                href="/gallery"
                onClick={(e) => {
                  e.preventDefault();
                  go('/gallery');
                }}
              >
                Explore ideas
              </Button>
              <Button
                outline
                href="/shop"
                onClick={(e) => {
                  e.preventDefault();
                  go('/shop');
                }}
              >
                Shop our picks
              </Button>
            </div>
            <span className="hero-note">HOME · GARDEN · LIVING</span>
          </div>
          <a href="#discover" className="scroll-cue" aria-label="Scroll to discover">
            <ArrowDown size={18} />
          </a>
        </section>
        <section className="category-section wrap" id="discover">
          <Heading
            eyebrow="ROOM TO ROAM"
            title="A home is more than four walls."
            description="Find a little inspiration for every corner of your world."
          />
          <div className="category-grid">
            {categories.map((item) => (
              <CategoryTile key={item.name} item={item} go={go} />
            ))}
          </div>
        </section>
        <section className="editorial-band">
          <div className="editorial-photo">
            <Image
              src={photos.courtyard}
              alt="Calm courtyard with natural stone and leafy planting"
            />
            <PinButton title="A calm courtyard garden" image={photos.courtyard} />
            <span className="photo-tag">A SLOWER KIND OF LIVING</span>
          </div>
          <div className="editorial-copy">
            <span className="eyebrow">A NOTE FROM US</span>
            <h2>
              Make room for
              <br />
              <em>what feels like you.</em>
            </h2>
            <p>
              Good design isn’t about having more. It’s about noticing what matters — the morning
              light, the chair everyone reaches for, the patch of green that makes you pause.
            </p>
            <Button
              outline
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                go('/about');
              }}
            >
              Get to know us
            </Button>
          </div>
        </section>
        <section className="latest-section wrap">
          <Heading
            eyebrow="FRESH FROM THE JOURNAL"
            title="Ideas worth keeping."
            description="Small shifts, thoughtful details, and spaces to come back to."
            action={
              <Button outline onClick={() => go('/gallery')}>
                All inspiration
              </Button>
            }
          />
          <ContentStatus message={latest.fallbackReason} />
          {latest.loading ? (
            <ContentSkeleton kind="latest" count={3} />
          ) : (
            <div className="latest-grid">
              {latest.data.map((x) => (
                <article className="latest-card" key={x.title}>
                  <div className="latest-image">
                    <Image src={x.image} alt={x.image_alt || x.caption} />
                    <PinButton title={x.title} image={x.image} pinImage={x.pin_image_url} />
                  </div>
                  <span className="eyebrow">
                    {x.category} · {x.style}
                  </span>
                  <h3>{x.title}</h3>
                  <p>{x.caption}</p>
                  <button className="text-link" onClick={() => go('/gallery')}>
                    Explore the idea <ArrowRight size={15} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
        <section className="shop-feature">
          <div className="shop-feature-copy">
            <span className="eyebrow light">THOUGHTFUL FINDS</span>
            <h2>
              Useful things,
              <br />
              <em>beautifully chosen.</em>
            </h2>
            <p>
              A few considered pieces to bring your favourite ideas to life. No rush, just good
              things.
            </p>
            <Button
              href="/shop"
              onClick={(e) => {
                e.preventDefault();
                go('/shop');
              }}
            >
              Browse shop picks
            </Button>
            <small className="aff-note">
              Some links are affiliate links; we may earn a small commission at no extra cost to
              you.
            </small>
          </div>
          <div className="shop-feature-image">
            <Image src={photos.detail} alt="Thoughtful natural home accessories" />
            <PinButton title="Natural home accessories" image={photos.detail} />
            <span>THE CONSIDERED EDIT · Nº 01</span>
          </div>
        </section>
        <section className="follow-strip wrap">
          <div>
            <span className="eyebrow">COME SAY HELLO</span>
            <h2>
              A little inspiration,
              <br />
              <em>wherever you scroll.</em>
            </h2>
          </div>
          <div className="follow-links">
            {socials.map((name) => (
              <a
                key={name}
                href={`https://${name.toLowerCase()}.com/dreamspacesliving`}
                target="_blank"
                rel="noreferrer"
              >
                <span>
                  <SocialIcon name={name} />
                </span>
                {name}
                <ArrowUpRight size={15} />
              </a>
            ))}
          </div>
          <InstagramFeed />
        </section>
      </main>
      <Newsletter />
    </>
  );
}
function Gallery({ openItem }) {
  const [cat, setCat] = useState('All'),
    [style, setStyle] = useState('All'),
    [space, setSpace] = useState('All'),
    [page, setPage] = useState(0);
  const pageSize = 8;
  const result = useContentPage('gallery', {
    page,
    pageSize,
    category: cat === 'All' ? '' : cat,
    style: style === 'All' ? '' : style,
    space: space === 'All' ? '' : space,
  });
  const found = result.data;
  return (
    <main className="subpage">
      <div className="page-intro wrap">
        <span className="eyebrow">THE IDEA GARDEN</span>
        <h1>
          Gather a little
          <br />
          <em>inspiration.</em>
        </h1>
        <p>
          A visual notebook of considered spaces, beautiful details and ideas for the way you live.
        </p>
      </div>
      <div className="filter-panel wrap">
        <div className="filter-group">
          <label>Explore by</label>
          <div>
            {['All', ...categories.map((c) => c.name)].map((x) => (
              <button
                className={cat === x ? 'selected' : ''}
                key={x}
                onClick={() => {
                  setCat(x);
                  setPage(0);
                }}
              >
                {x}
              </button>
            ))}
          </div>
        </div>
        <div className="select-filters">
          <label>
            Style{' '}
            <select
              value={style}
              onChange={(e) => {
                setStyle(e.target.value);
                setPage(0);
              }}
            >
              <option>All</option>
              {['Colonial', 'Modern', 'Mediterranean', 'Tropical', 'Indian traditional'].map(
                (x) => (
                  <option key={x}>{x}</option>
                ),
              )}
            </select>
          </label>
          <label>
            Space{' '}
            <select
              value={space}
              onChange={(e) => {
                setSpace(e.target.value);
                setPage(0);
              }}
            >
              <option>All</option>
              {['Entrance', 'Patio', 'Garden', 'Living room', 'Balcony', 'Courtyard'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <ContentStatus message={result.fallbackReason} />
      {result.loading ? (
        <ContentSkeleton kind="gallery" count={pageSize} />
      ) : (
        <div className="masonry wrap">
          {found.map((x, i) => (
            <article className={`photo-card photo-card-${i % 4}`} key={x.title}>
              <button
                className="photo-trigger"
                onClick={() => openItem(x)}
                aria-label={`Open ${x.title}`}
              >
                <Image src={x.image} alt={x.image_alt || x.caption} />
                <span className="photo-shade" />
                <span className="photo-caption">
                  <small>
                    {x.category} · {x.style}
                  </small>
                  <b>{x.title}</b>
                </span>
              </button>
              <PinButton title={x.title} image={x.image} pinImage={x.pin_image_url} />
            </article>
          ))}
          {found.length === 0 && (
            <p className="empty-state">No ideas in this corner yet. Try another filter.</p>
          )}
        </div>
      )}
      <Pagination
        page={page}
        totalCount={result.totalCount}
        pageSize={pageSize}
        onChange={setPage}
      />
      <div className="boards wrap">
        <span className="eyebrow">PINTEREST, BUT MAKE IT HOME</span>
        <h2>Follow the threads.</h2>
        <div className="board-tiles">
          {[
            { title: 'Portico and Entrances', category: 'Portico', href: '/portico' },
            { title: 'Pergola and Outdoor Living', category: 'Pergola', href: '/pergola' },
            { title: 'Garden Ideas', category: 'Garden', href: '/garden' },
            { title: 'Interior Styling', category: 'Interiors', href: '/interiors' },
            { title: 'Shop the Look', category: null, href: '/shop' },
          ].map((board) => {
            const boardImage =
              categories.find((entry) => entry.name === board.category)?.image || photos.detail;
            return (
              <article className="board-tile" key={board.title}>
                <a href={board.href}>
                  <Image src={boardImage} alt={`${board.title} board inspiration`} />
                  <span>
                    <Pin size={14} />
                    {board.title}
                    <ArrowUpRight size={14} />
                  </span>
                </a>
                <PinButton title={board.title} image={boardImage} />
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
function Shop() {
  const [country, setCountry] = useState(() => readSavedCountry() || 'INTL');
  const [countryReady, setCountryReady] = useState(() => Boolean(readSavedCountry()));
  const [page, setPage] = useState(0);
  const manualCountryChoice = useRef(Boolean(readSavedCountry()));
  const pageSize = 8;

  useEffect(() => {
    if (readSavedCountry()) return undefined;
    let active = true;
    fetch('/api/geo')
      .then((response) => {
        if (!response.ok) throw new Error('Could not detect visitor country.');
        return response.json();
      })
      .then((geo) => {
        if (active && !manualCountryChoice.current && !readSavedCountry()) {
          setCountry(geo.country === 'IN' ? 'IN' : 'INTL');
          setCountryReady(true);
        }
      })
      .catch(() => {
        if (active) setCountryReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  function chooseCountry(value) {
    manualCountryChoice.current = true;
    setCountry(value);
    setCountryReady(true);
    setPage(0);
    saveCountry(value);
  }

  const result = useContentPage('products', { page, pageSize, country });
  const goods = result.data;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `DreamSpaces Living Shop Picks — ${country}`,
    itemListElement: goods.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.title,
      url: new URL(affiliateHref(p), location.origin).toString(),
      image: p.image,
    })),
  };
  return (
    <main className="subpage">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <div className="page-intro shop-intro wrap">
        <span className="eyebrow">THE THOUGHTFUL EDIT</span>
        <h1>
          Good things for
          <br />
          <em>everyday living.</em>
        </h1>
        <p>Objects with a purpose, gathered to help make a space feel like yours.</p>
        <div className="disclosure-inline">
          Affiliate disclosure: some links are affiliate links; we may earn a small commission at no
          extra cost to you. <a href="/disclosure">Read more</a>
        </div>
      </div>
      <section className="shop-controls wrap">
        <div>
          <span className="eyebrow">SHOP BY YOUR SIDE OF THE WORLD</span>
          <div className="country-switch">
            <button
              onClick={() => chooseCountry('IN')}
              className={country === 'IN' ? 'active' : ''}
            >
              India <span>IN</span>
            </button>
            <button
              onClick={() => chooseCountry('INTL')}
              className={country === 'INTL' ? 'active' : ''}
            >
              International <span>INTL</span>
            </button>
          </div>
        </div>
        <p>Thoughtfully gathered. Check latest price on store page.</p>
      </section>
      <ContentStatus message={result.fallbackReason} />
      {result.loading || !countryReady ? (
        <ContentSkeleton kind="products" count={pageSize} />
      ) : (
        <section className="product-grid wrap">
          {goods.map((p) => (
            <Product key={p.title} item={p} />
          ))}
          {goods.length === 0 && <p className="empty-state">No shop picks are available yet.</p>}
        </section>
      )}
      <Pagination
        page={page}
        totalCount={result.totalCount}
        pageSize={pageSize}
        onChange={setPage}
      />
      <div className="shop-note wrap">
        <Sprout />
        <p>
          Our picks are chosen for their thoughtful details, usefulness and lasting appeal. Store
          availability can change, so check the retailer’s page for current information.
        </p>
      </div>
    </main>
  );
}
function affiliateHref(p) {
  const sourceParams = new URLSearchParams(location.search);
  const source = sourceParams.get('src') || sourceParams.get('utm_source');
  const src = ['facebook', 'instagram', 'pinterest', 'site'].includes(source) ? source : 'site';
  const consented = localStorage.getItem('dsl-cookie-choice') === 'analytics';
  const params = new URLSearchParams();
  if (consented) params.set('src', src);
  return `/go/${encodeURIComponent(p.slug)}${params.size ? `?${params}` : ''}`;
}
function Product({ item: p }) {
  const [liked, setLiked] = useState(false);
  return (
    <article className="product-card">
      <div className="product-image">
        <Image src={p.image} alt={p.image_alt || p.title} />
        <PinButton title={p.title} image={p.image} />
        <span className="affiliate-pill">Affiliate link</span>
        <button
          className={`heart-button ${liked ? 'liked' : ''}`}
          aria-label="Save product"
          onClick={() => setLiked(!liked)}
        >
          <Heart size={17} fill={liked ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="product-info">
        <span className="eyebrow">
          {p.category} · {p.store}
        </span>
        <h3>{p.title}</h3>
        <p>{p.note}</p>
        <div className="product-bottom">
          <small>
            {p.price}
            <br />
            on the store page
          </small>
          <a href={affiliateHref(p)} target="_blank" rel="sponsored noopener">
            View product <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </article>
  );
}
function Guides({ openArticle }) {
  const [page, setPage] = useState(0);
  const pageSize = 8;
  const result = useContentPage('posts', { page, pageSize });
  const articles = result.data;
  return (
    <main className="subpage">
      <div className="page-intro wrap">
        <span className="eyebrow">THE DREAMSPACES JOURNAL</span>
        <h1>
          Ideas to make
          <br />
          <em>life feel lovely.</em>
        </h1>
        <p>Practical guides, considered inspiration, and fresh ways to look at home.</p>
      </div>
      <ContentStatus message={result.fallbackReason} />
      {result.loading ? (
        <ContentSkeleton kind="guides" count={3} />
      ) : (
        <div className="article-list wrap">
          {articles.map((a, i) => (
            <article className="article-row" key={a.title}>
              <div className="article-image">
                <Image src={a.image} alt={a.cover_alt || a.title} />
                <PinButton title={a.title} image={a.image} pinImage={a.pin_image_url} />
              </div>
              <div className="article-text">
                <span className="eyebrow">
                  0{i + 1} — {a.category} · {a.time}
                </span>
                <h2>{a.title}</h2>
                <p>{a.excerpt}</p>
                <button className="text-link" onClick={() => openArticle(a)}>
                  Read the guide <ArrowRight size={15} />
                </button>
              </div>
            </article>
          ))}
          {articles.length === 0 && (
            <p className="empty-state">No published guides are available yet.</p>
          )}
        </div>
      )}
      <Pagination
        page={page}
        totalCount={result.totalCount}
        pageSize={pageSize}
        onChange={setPage}
      />
      <Newsletter />
    </main>
  );
}
function Reels() {
  const [page, setPage] = useState(0);
  const pageSize = 8;
  const result = useContentPage('reels', { page, pageSize });
  const reels = result.data;
  return (
    <main className="subpage">
      <div className="page-intro wrap">
        <span className="eyebrow">A LITTLE SOMETHING MOVING</span>
        <h1>
          Spaces in
          <br />
          <em>good light.</em>
        </h1>
        <p>
          Quick tours, little details and ideas in motion. Add a hosted MP4/WebM in the reels data
          to enable playback.
        </p>
      </div>
      <ContentStatus message={result.fallbackReason} />
      {result.loading ? (
        <ContentSkeleton kind="reels" count={4} />
      ) : (
        <div className="reel-grid wrap">
          {reels.map((r, i) => (
            <article className="reel-card" key={r.title}>
              {r.video ? (
                <video controls playsInline poster={r.image} aria-label={r.title}>
                  <source src={r.video} />
                </video>
              ) : (
                <a
                  className="reel-placeholder"
                  href="https://instagram.com/dreamspacesliving"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Image src={r.image} alt={r.thumbnail_alt || r.alt} />
                  <span className="play-button">▶</span>
                  <span className="reel-caption">
                    <small>PLACEHOLDER · REEL 0{i + 1}</small>
                    <b>{r.title}</b>
                    <span>
                      View on Instagram <ArrowUpRight size={13} />
                    </span>
                  </span>
                </a>
              )}
              <PinButton title={r.title} image={r.image} pinImage={r.pin_image_url} />
            </article>
          ))}
          {reels.length === 0 && (
            <p className="empty-state">No published reels are available yet.</p>
          )}
        </div>
      )}
      <Pagination
        page={page}
        totalCount={result.totalCount}
        pageSize={pageSize}
        onChange={setPage}
      />
      <div className="reel-follow">
        <Instagram />
        <h2>More little moments, over on Instagram.</h2>
        <a href="https://instagram.com/dreamspacesliving" target="_blank" rel="noreferrer">
          Follow @dreamspacesliving <ArrowUpRight size={15} />
        </a>
      </div>
    </main>
  );
}
function CategoryPage({ path, go, openArticle }) {
  const item = categories.find((x) => x.path === path),
    copy = {
      Portico:
        'A thoughtful entrance sets the feeling for everything that follows. Explore shaded thresholds, graceful arches and details that say welcome.',
      Pergola:
        'A little shade, a little sky, and somewhere to linger. Explore outdoor rooms made for the slower parts of the day.',
      Garden:
        'A patch of green can change the whole feeling of a home. Find planting ideas, garden details and ways to grow at your own pace.',
      Interiors:
        'Rooms shaped by the things you love. Find thoughtful details, natural materials and easy ways to make a space feel yours.',
    };
  const categoryName = item?.name ?? '';
  const galleryResult = useContentPage('gallery', { page: 0, pageSize: 3, category: categoryName });
  const postsResult = useContentPage('posts', { page: 0, pageSize: 8, category: categoryName });
  const cards = galleryResult.data;
  const post = postsResult.data[0];
  return (
    <main className="subpage">
      <div className="category-hero wrap">
        <div className="category-hero-copy">
          <span className="eyebrow">THE DREAMSPACES GUIDE · {item.name.toUpperCase()}</span>
          <h1>
            {item.name === 'Portico'
              ? 'A beautiful'
              : item.name === 'Pergola'
                ? 'A room without'
                : item.name === 'Garden'
                  ? 'Let the green'
                  : 'Spaces to call'}
            <br />
            <em>
              {item.name === 'Portico'
                ? 'welcome.'
                : item.name === 'Pergola'
                  ? 'four walls.'
                  : item.name === 'Garden'
                    ? 'find you.'
                    : 'your own.'}
            </em>
          </h1>
          <p>{copy[item.name]}</p>
          <Button outline onClick={() => go('/gallery')}>
            Explore the gallery
          </Button>
        </div>
        <div className="category-hero-photo">
          <Image src={item.image} alt={`${item.name} inspiration`} eager />
          <PinButton title={`${item.name} inspiration`} image={item.image} />
        </div>
      </div>
      <section className="wrap category-content">
        <Heading eyebrow={`A FEW ${item.name.toUpperCase()} IDEAS`} title="Take a closer look." />
        <ContentStatus message={galleryResult.fallbackReason || postsResult.fallbackReason} />
        {galleryResult.loading || postsResult.loading ? (
          <ContentSkeleton kind="latest" count={3} />
        ) : (
          <div className="latest-grid">
            {cards.map((x) => (
              <article className="latest-card" key={x.title}>
                <div className="latest-image">
                  <Image src={x.image} alt={x.image_alt || x.caption} />
                  <PinButton title={x.title} image={x.image} pinImage={x.pin_image_url} />
                </div>
                <span className="eyebrow">
                  {x.style} · {x.space}
                </span>
                <h3>{x.title}</h3>
                <p>{x.caption}</p>
              </article>
            ))}
          </div>
        )}
        {post && (
          <div className="category-guide">
            <span className="eyebrow">A GUIDE TO GET YOU STARTED</span>
            <h2>{post.title}</h2>
            <p>{post.excerpt}</p>
            <button className="text-link" onClick={() => openArticle(post)}>
              Read the guide <ArrowRight size={15} />
            </button>
          </div>
        )}
      </section>
      <Newsletter />
    </main>
  );
}
function About() {
  return (
    <main className="subpage">
      <div className="about-layout wrap">
        <div className="about-copy">
          <span className="eyebrow">A NOTE ON HOW WE LIVE</span>
          <h1>
            Home is a feeling
            <br />
            <em>we make together.</em>
          </h1>
          <p className="lead">
            DreamSpaces Living shares ideas for porticos, pergolas, gardens and interiors, from
            classic Indian homes to modern international styles.
          </p>
          <p>
            We believe the spaces around us can make everyday life feel a little more generous. Not
            perfect. Not precious. Just thoughtful, practical and personal.
          </p>
          <p>
            Here you’ll find considered inspiration for the welcome at your front door, the shade in
            your garden and the quiet corners that make a house yours.
          </p>
          <div className="signature">
            With warmth,
            <br />
            <em>DreamSpaces Living</em>
          </div>
        </div>
        <div className="about-image">
          <Image src={photos.courtyard} alt="A serene and leafy home courtyard" />
          <PinButton title="A serene and leafy home courtyard" image={photos.courtyard} />
          <div className="about-stamp">
            A PLACE
            <br />
            TO FEEL
            <br />
            AT HOME
          </div>
        </div>
      </div>
    </main>
  );
}
function Contact() {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('Thank you. Your note has been sent.');

  async function submitContact(event) {
    event.preventDefault();
    setError('');
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const message = String(formData.get('message') || '').trim();

    if (!name || name.length > 100) {
      setError('Enter your name (up to 100 characters).');
      return;
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (message.length < 2 || message.length > 5000) {
      setError('Your note must be between 2 and 5,000 characters.');
      return;
    }

    setStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          message,
          website: formData.get('website') || '',
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(result.error || 'We could not send your note. Please try again.');
      setSuccessMessage(result.message || 'Thank you. Your note has been sent.');
      setStatus('sent');
      form.reset();
    } catch (submitError) {
      setStatus('idle');
      setError(submitError.message || 'We could not send your note. Please try again.');
    }
  }

  return (
    <main className="subpage">
      <div className="contact-layout wrap">
        <div>
          <span className="eyebrow">WE’D LOVE TO HEAR FROM YOU</span>
          <h1>
            Let’s start
            <br />
            <em>a conversation.</em>
          </h1>
          <p>
            Have a question, an idea to share, or a lovely space you think we should see? Drop us a
            note.
          </p>
          <div className="contact-social">
            {socials.map((n) => (
              <a
                key={n}
                href={`https://${n.toLowerCase()}.com/dreamspacesliving`}
                target="_blank"
                rel="noreferrer"
              >
                <SocialIcon name={n} /> {n}
              </a>
            ))}
          </div>
        </div>
        {status === 'sent' ? (
          <div className="contact-success" role="status">
            <Check />
            <h2>Thank you for your note.</h2>
            <p>{successMessage}</p>
            <small>
              Your details are used only to respond. See our <a href="/privacy">privacy policy</a>.
            </small>
          </div>
        ) : (
          <form className="contact-form" onSubmit={submitContact}>
            <label>
              Your name
              <input
                name="name"
                autoComplete="name"
                maxLength={100}
                required
                placeholder="How should we call you?"
                disabled={status === 'sending'}
              />
            </label>
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                placeholder="you@example.com"
                disabled={status === 'sending'}
              />
            </label>
            <label>
              Your note
              <textarea
                name="message"
                minLength={2}
                maxLength={5000}
                required
                rows="5"
                placeholder="Tell us what's on your mind…"
                disabled={status === 'sending'}
              />
            </label>
            <div className="form-honeypot" aria-hidden="true">
              <label htmlFor="contact-website">Leave this field blank</label>
              <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button className="button" type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send your note'} <ArrowRight size={16} />
            </button>
            <small>
              We use your details only to reply. See our <a href="/privacy">privacy policy</a>.
            </small>
          </form>
        )}
      </div>
    </main>
  );
}
function loadPinterestTag() {
  const tagId = import.meta.env.VITE_PINTEREST_TAG_ID?.trim();
  if (!tagId || window.pintrk) return;
  window.pintrk = function () {
    window.pintrk.queue.push(Array.prototype.slice.call(arguments));
  };
  window.pintrk.queue = [];
  window.pintrk.version = '3.0';
  window.pintrk('load', tagId);
  window.pintrk('page');
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://s.pinimg.com/ct/core.js';
  document.head.appendChild(script);
}
function CookieNotice() {
  const [show, setShow] = useState(() => !localStorage.getItem('dsl-cookie-choice'));
  useEffect(() => {
    const open = () => setShow(true);
    window.addEventListener('dsl-cookie-settings', open);
    return () => window.removeEventListener('dsl-cookie-settings', open);
  }, []);
  if (!show) return null;
  const dismiss = (choice = 'essential') => {
    localStorage.setItem('dsl-cookie-choice', choice);
    document.cookie = `dsl-cookie-choice=${choice}; Path=/; Max-Age=${choice === 'analytics' ? 31536000 : 0}; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
    setShow(false);
    if (choice === 'analytics') loadPinterestTag();
    else if (window.pintrk) {
      document.querySelector('script[src="https://s.pinimg.com/ct/core.js"]')?.remove();
      delete window.pintrk;
    }
  };
  return (
    <aside className="cookie-notice" aria-label="Cookie notice">
      <p>
        Essential storage keeps your preferences. Optional affiliate click analytics and Pinterest
        measurement stay off unless you choose to enable them.
      </p>
      <button onClick={() => dismiss('essential')}>
        Essential only <Check size={14} />
      </button>
      <button onClick={() => dismiss('analytics')}>Allow optional measurement</button>
      <a href="/privacy" onClick={() => dismiss('essential')}>
        Privacy details
      </a>
    </aside>
  );
}
function Footer({ go }) {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Logo reverse />
          <p>
            Thoughtful inspiration for the spaces
            <br />
            that make a life.
          </p>
          <div className="social-icons">
            {socials.map((n) => (
              <a
                key={n}
                href={`https://${n.toLowerCase()}.com/dreamspacesliving`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Follow us on ${n}`}
              >
                <SocialIcon name={n} />
              </a>
            ))}
          </div>
        </div>
        <div className="footer-col">
          <span className="eyebrow light">WANDER A LITTLE</span>
          {[
            ['Inspiration', '/gallery'],
            ['Reels', '/reels'],
            ['Guides', '/guides'],
            ['Shop picks', '/shop'],
          ].map(([n, u]) => (
            <a
              key={u}
              href={u}
              onClick={(e) => {
                e.preventDefault();
                go(u);
              }}
            >
              {n}
            </a>
          ))}
        </div>
        <div className="footer-col">
          <span className="eyebrow light">THE SMALL PRINT</span>
          {[
            ['Our story', '/about'],
            ['Contact', '/contact'],
            ['Affiliate disclosure', '/disclosure'],
            ['Privacy policy', '/privacy'],
            ['Terms', '/terms'],
          ].map(([n, u]) => (
            <a
              key={u}
              href={u}
              onClick={(e) => {
                e.preventDefault();
                go(u);
              }}
            >
              {n}
            </a>
          ))}
          <button
            className="cookie-settings-link"
            type="button"
            onClick={() => window.dispatchEvent(new Event('dsl-cookie-settings'))}
          >
            Cookie settings
          </button>
        </div>
        <div className="footer-news">
          <span className="eyebrow light">A NOTE NOW AND THEN</span>
          <p>Fresh thoughts for a home well lived.</p>
          <a
            href="#newsletter"
            onClick={(e) => {
              e.preventDefault();
              if (!document.querySelector('.newsletter')) go('/');
              setTimeout(
                () => document.querySelector('.newsletter')?.scrollIntoView({ behavior: 'smooth' }),
                100,
              );
            }}
          >
            Join the newsletter <ArrowRight size={15} />
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 DreamSpaces Living</span>
        <span>
          Made for a life well lived <span className="footer-sun">✳</span>
        </span>
        <a href="https://pinterest.com/dreamspacesliving" target="_blank" rel="noreferrer">
          @dreamspacesliving
        </a>
      </div>
    </footer>
  );
}
function setMeta(selector, attribute, value) {
  let element = document.head.querySelector(selector);
  if (value === null || value === undefined || value === '') {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement('meta');
    const key = selector.match(/^meta\[(name|property)="([^"]+)"\]$/);
    if (key) element.setAttribute(key[1], key[2]);
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}
function setLink(rel, href) {
  let element = document.head.querySelector(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
}
function setJsonLd(id, value) {
  let element = document.getElementById(id);
  if (!value) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement('script');
    element.id = id;
    element.type = 'application/ld+json';
    document.head.appendChild(element);
  }
  element.textContent = JSON.stringify(value);
}
function pageCopy(path, item) {
  if (item) return { title: item.title, description: item.excerpt || item.caption || item.title };
  const pages = {
    '/': [
      'Thoughtful home and garden inspiration',
      'DreamSpaces Living shares considered ideas for porticos, pergolas, gardens and interiors. Design your dream. Live beautifully.',
    ],
    '/gallery': [
      'Home and garden inspiration',
      'Explore a visual notebook of thoughtful porticos, pergolas, gardens and interiors.',
    ],
    '/shop': [
      'Thoughtful home and garden shop picks',
      'Considered products for everyday living. Check the retailer for current price and availability.',
    ],
    '/guides': [
      'Home, garden and design guides',
      'Practical guides and considered inspiration for a home that feels like yours.',
    ],
    '/reels': [
      'DreamSpaces Living on Instagram',
      'See little tours, thoughtful details and spaces in good light.',
    ],
    '/about': [
      'Our story',
      'Thoughtful inspiration for the spaces that make a life. Meet DreamSpaces Living.',
    ],
    '/contact': [
      'Contact DreamSpaces Living',
      'Have a question or a space to share? Get in touch with DreamSpaces Living.',
    ],
    '/disclosure': [
      'Affiliate disclosure',
      'Learn how affiliate links support DreamSpaces Living at no extra cost to you.',
    ],
    '/privacy': [
      'Privacy policy',
      'How DreamSpaces Living handles newsletter, contact and affiliate attribution information.',
    ],
    '/terms': [
      'Terms of use',
      'Terms for using DreamSpaces Living editorial content and product information.',
    ],
  };
  const category = categories.find((entry) => entry.path === path);
  if (category)
    return [
      `${category.name} ideas`,
      `Thoughtful ${category.name.toLowerCase()} inspiration, practical ideas and spaces to make your own.`,
    ];
  return (
    pages[path] || [
      'Home and garden inspiration',
      'Thoughtful ideas for home, garden and living from DreamSpaces Living.',
    ]
  );
}
function usePageMetadata(path, pageItem) {
  useEffect(() => {
    const isAdmin = path === '/admin';
    const guideMatch = path.match(/^\/guides\/([^/]+)$/);
    const galleryMatch = path.match(/^\/gallery\/([^/]+)$/);
    const expectedSlug = guideMatch?.[1] || galleryMatch?.[1];
    const detail = expectedSlug && pageItem?.slug === expectedSlug ? pageItem : null;
    const isArticle = Boolean(guideMatch && detail);
    const [label, description] = pageCopy(path, detail);
    const title = isAdmin ? 'Admin | DreamSpaces Living' : `${label} | DreamSpaces Living`;
    const origin = window.location.origin;
    const canonicalUrl = new URL(path, origin).toString();
    const socialImage = detail
      ? pinterestImageUrl(detail.image, detail.pin_image_url)
      : photos.hero;

    document.title = title;
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:type"]', 'content', isArticle ? 'article' : 'website');
    setMeta('meta[property="og:site_name"]', 'content', 'DreamSpaces Living');
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[property="og:image"]', 'content', socialImage);
    setMeta(
      'meta[property="og:image:alt"]',
      'content',
      detail?.cover_alt || detail?.image_alt || detail?.title || 'DreamSpaces Living inspiration',
    );
    setMeta('meta[property="og:image:width"]', 'content', detail ? '1000' : null);
    setMeta('meta[property="og:image:height"]', 'content', detail ? '1500' : null);
    setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
    setMeta('meta[name="twitter:image"]', 'content', socialImage);
    setMeta(
      'meta[name="twitter:image:alt"]',
      'content',
      detail?.cover_alt || detail?.image_alt || detail?.title || 'DreamSpaces Living inspiration',
    );
    setMeta('meta[name="twitter:url"]', 'content', canonicalUrl);
    setMeta('meta[name="twitter:creator"]', 'content', '@dreamspacesliving');
    setMeta('meta[name="pinterest-rich-pin"]', 'content', 'true');
    setMeta(
      'meta[name="p:domain_verify"]',
      'content',
      import.meta.env.VITE_PINTEREST_VERIFY?.trim(),
    );
    setMeta(
      'meta[name="pinterest-tag-id"]',
      'content',
      import.meta.env.VITE_PINTEREST_TAG_ID?.trim(),
    );
    setLink('canonical', canonicalUrl);
    if (localStorage.getItem('dsl-cookie-choice') === 'analytics') {
      if (window.pintrk) window.pintrk('page');
      else loadPinterestTag();
    }

    if (isArticle) {
      const publishedAt = detail.published_at || detail.created_at;
      setMeta('meta[property="article:author"]', 'content', 'DreamSpaces Living');
      setMeta(
        'meta[property="article:published_time"]',
        'content',
        publishedAt ? new Date(publishedAt).toISOString() : null,
      );
      setMeta(
        'meta[property="article:modified_time"]',
        'content',
        detail.updated_at ? new Date(detail.updated_at).toISOString() : null,
      );
    } else {
      setMeta('meta[property="article:author"]', 'content', null);
      setMeta('meta[property="article:published_time"]', 'content', null);
      setMeta('meta[property="article:modified_time"]', 'content', null);
    }

    if (isAdmin) setMeta('meta[name="robots"]', 'content', 'noindex, nofollow, noarchive');
    else setMeta('meta[name="robots"]', 'content', null);

    setJsonLd('site-organization-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'DreamSpaces Living',
      url: `${origin}/`,
      logo: `${origin}/favicon.svg`,
      description: 'Thoughtful inspiration for home, garden and living.',
      sameAs: [
        'https://instagram.com/dreamspacesliving',
        'https://facebook.com/dreamspacesliving',
        'https://pinterest.com/dreamspacesliving',
      ],
    });
    setJsonLd(
      'page-article-jsonld',
      isArticle
        ? {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: detail.title,
            description: detail.excerpt,
            image: [socialImage],
            datePublished: detail.published_at || detail.created_at,
            dateModified: detail.updated_at || detail.published_at || detail.created_at,
            author: { '@type': 'Organization', name: 'DreamSpaces Living', url: `${origin}/about` },
            publisher: {
              '@type': 'Organization',
              name: 'DreamSpaces Living',
              logo: { '@type': 'ImageObject', url: `${origin}/favicon.svg` },
            },
            mainEntityOfPage: canonicalUrl,
          }
        : null,
    );
  }, [path, pageItem]);
}

export default function App() {
  const [path, setPath] = useState(location.pathname);
  const [pageItem, setPageItem] = useState(null);
  const go = (to) => {
    history.pushState({}, '', to);
    setPath(to);
    setPageItem(null);
    scrollTo(0, 0);
  };
  const openGuide = (item) => go(`/guides/${encodeURIComponent(contentSlug(item))}`);
  const openGalleryItem = (item) => go(`/gallery/${encodeURIComponent(contentSlug(item))}`);

  useEffect(() => {
    const pop = () => {
      setPath(location.pathname);
      setPageItem(null);
    };
    addEventListener('popstate', pop);
    return () => removeEventListener('popstate', pop);
  }, []);

  usePageMetadata(path, pageItem);

  const guideMatch = path.match(/^\/guides\/([^/]+)$/);
  const galleryMatch = path.match(/^\/gallery\/([^/]+)$/);
  let content;
  if (path === '/') content = <Home go={go} />;
  else if (path === '/gallery') content = <Gallery openItem={openGalleryItem} />;
  else if (galleryMatch)
    content = (
      <ContentDetail
        type="gallery"
        slug={decodeURIComponent(galleryMatch[1])}
        onItem={setPageItem}
        ShareButtons={ShareButtons}
      />
    );
  else if (path === '/shop') content = <Shop />;
  else if (path === '/guides') content = <Guides openArticle={openGuide} />;
  else if (guideMatch)
    content = (
      <ContentDetail
        type="posts"
        slug={decodeURIComponent(guideMatch[1])}
        onItem={setPageItem}
        ShareButtons={ShareButtons}
      />
    );
  else if (path === '/reels') content = <Reels />;
  else if (path === '/about') content = <About />;
  else if (path === '/contact') content = <Contact />;
  else if (['/disclosure', '/privacy', '/terms'].includes(path)) content = <Legal path={path} />;
  else if (categories.some((x) => x.path === path))
    content = <CategoryPage path={path} go={go} openArticle={openGuide} />;
  else content = <Home go={go} />;

  if (path === '/admin')
    return (
      <Suspense
        fallback={
          <main className="subpage">
            <p className="wrap">Loading…</p>
          </main>
        }
      >
        <Admin />
      </Suspense>
    );
  return (
    <>
      <Header path={path} go={go} />
      <Suspense
        fallback={
          <main className="subpage">
            <p className="wrap">Loading…</p>
          </main>
        }
      >
        {content}
      </Suspense>
      {!guideMatch && !galleryMatch && (
        <div className="global-share wrap">
          <ShareButtons title={pageCopy(path, null)[0]} image={photos.hero} />
        </div>
      )}
      <Footer go={go} />
      <CookieNotice />
    </>
  );
}
