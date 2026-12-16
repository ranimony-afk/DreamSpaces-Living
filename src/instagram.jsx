import { useEffect, useState } from 'react';
import { ArrowUpRight, Instagram } from 'lucide-react';
import { photos } from './content/index.js';
import { useContentPage } from './content/useContentPage.js';
import { PinButton } from './pinterest.jsx';
import ResponsiveImage from './responsive-image.jsx';
import './instagram.css';

const FALLBACK_PHOTOS = Object.entries(photos)
  .slice(0, 6)
  .map(([name, image]) => ({
    id: name,
    image,
    alt: `${name} home and garden inspiration`,
    url: '/gallery',
  }));

export default function InstagramFeed() {
  const ownGallery = useContentPage('gallery', { page: 0, pageSize: 6 });
  const [feedItems, setFeedItems] = useState([]);
  useEffect(() => {
    let active = true;
    fetch('/api/instagram')
      .then((response) =>
        response.ok ? response.json() : Promise.reject(new Error('Feed unavailable')),
      )
      .then((result) => {
        if (active && Array.isArray(result.items)) setFeedItems(result.items);
      })
      .catch(() => {
        if (active) setFeedItems([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const galleryImages = ownGallery.data.map((item) => ({
    id: item.id || item.slug || item.title,
    image: item.image,
    alt: item.image_alt || item.caption || item.title,
    url: `/gallery/${encodeURIComponent(item.slug || item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}`,
    pinImage: item.pin_image_url,
  }));
  const items = feedItems.length
    ? feedItems
    : galleryImages.length
      ? galleryImages
      : FALLBACK_PHOTOS;
  return (
    <section className="instagram-feed" aria-label="Instagram and recent inspiration">
      <div className="instagram-feed-head">
        <div>
          <Instagram size={17} />
          <span>@dreamspacesliving</span>
          <small>
            {feedItems.length ? 'LATEST FROM INSTAGRAM' : 'OUR IMAGES, WHILE THE FEED IS AWAY'}
          </small>
        </div>
        <a href="https://instagram.com/dreamspacesliving" target="_blank" rel="noreferrer">
          Follow <ArrowUpRight size={14} />
        </a>
      </div>
      <div className="instagram-feed-grid">
        {items.map((item) => (
          <figure className="instagram-feed-image" key={item.id}>
            <a
              href={item.url}
              target={item.url.startsWith('http') ? '_blank' : undefined}
              rel={item.url.startsWith('http') ? 'noreferrer' : undefined}
            >
              <ResponsiveImage
                src={item.image}
                alt={item.alt}
                width={600}
                height={600}
                sizes="(max-width: 650px) 33vw, 16vw"
              />
            </a>
            <PinButton title={item.alt} image={item.image} pinImage={item.pinImage} />
          </figure>
        ))}
      </div>
      {!feedItems.length && (
        <p className="instagram-feed-note">
          A small grid of our own inspiration images appears here when a live Instagram feed is not
          configured.
        </p>
      )}
    </section>
  );
}
