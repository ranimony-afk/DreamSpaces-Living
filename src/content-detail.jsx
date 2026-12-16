import { useEffect } from 'react';
import { Sprout } from 'lucide-react';
import { useContentItem } from './content/useContentItem.js';
import { PinButton, pinterestImageUrl } from './pinterest.jsx';
import ResponsiveImage from './responsive-image.jsx';
import './detail-pages.css';

function markdownHeadings(source) {
  return source
    .split('\n')
    .filter((line) => line.startsWith('## '))
    .map((line) => line.slice(3));
}
function headingId(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
function renderInlineMarkdown(text) {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .map((part) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={part}>{part.slice(2, -2)}</strong>
      ) : (
        part
      ),
    );
}
function MarkdownBody({ source }) {
  const blocks = source.trim().split(/\n\s*\n/);
  return blocks.map((block) => {
    const lines = block.split('\n');
    const heading = lines[0].match(/^##\s+(.+)$/);
    if (heading) {
      const title = heading[1];
      return (
        <h2 id={headingId(title)} key={title}>
          {title}
        </h2>
      );
    }
    if (lines.every((line) => line.startsWith('- '))) {
      return (
        <ul key={block}>
          {lines.map((line) => (
            <li key={line}>{renderInlineMarkdown(line.slice(2))}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={block}>
        {lines.map((line, index) => (
          <span key={line}>
            {renderInlineMarkdown(line)}
            {index < lines.length - 1 && <br />}
          </span>
        ))}
      </p>
    );
  });
}
function ArticlePage({ article, ShareButtons }) {
  const headings = markdownHeadings(article.bodyMarkdown || '');
  return (
    <main className="subpage guide-detail-page">
      <article className="article-page wrap">
        <div className="article-page-hero">
          <ResponsiveImage
            src={article.image}
            alt={article.cover_alt || article.title}
            width={1000}
            height={1500}
            sizes="(max-width: 760px) 100vw, 38vw"
            eager
          />
          <PinButton title={article.title} image={article.image} pinImage={article.pin_image_url} />
        </div>
        <div className="article-page-body">
          <span className="eyebrow">
            {article.category} · DREAMSPACES GUIDE · {article.time}
          </span>
          <h1>{article.title}</h1>
          <p className="article-deck">{article.excerpt}</p>
          {headings.length > 0 && (
            <nav className="toc" aria-label="In this guide">
              <b>IN THIS GUIDE</b>
              {headings.map((heading) => (
                <a href={`#${headingId(heading)}`} key={heading}>
                  {heading}
                </a>
              ))}
            </nav>
          )}
          <div className="article-content">
            <MarkdownBody source={article.bodyMarkdown || ''} />
          </div>
          <div className="pin-image">
            <ResponsiveImage
              src={pinterestImageUrl(article.image, article.pin_image_url)}
              alt={`${article.title} — vertical Pinterest image`}
              width={1000}
              height={1500}
              sizes="(max-width: 700px) 100vw, 400px"
            />
            <span>PIN THIS IDEA · 1000 × 1500</span>
            <PinButton
              title={article.title}
              image={article.image}
              pinImage={article.pin_image_url}
            />
          </div>
          <div className="author-box">
            <span className="author-avatar">D</span>
            <div>
              <b>DreamSpaces Living</b>
              <small>Home · Garden · Living</small>
            </div>
            <Sprout size={19} />
          </div>
          <ShareButtons
            title={article.title}
            image={article.image}
            pinImage={article.pin_image_url}
          />
        </div>
      </article>
    </main>
  );
}
function GalleryDetailPage({ item, ShareButtons }) {
  const tips = Array.isArray(item.tips) ? item.tips : item.tip ? [item.tip] : [];
  return (
    <main className="subpage gallery-detail-page">
      <article className="gallery-detail wrap">
        <div className="gallery-detail-hero">
          <ResponsiveImage
            src={item.image}
            alt={item.image_alt || item.caption || item.title}
            width={1000}
            height={1500}
            sizes="(max-width: 760px) 100vw, 38vw"
            eager
          />
          <PinButton title={item.title} image={item.image} pinImage={item.pin_image_url} />
        </div>
        <div className="gallery-detail-copy">
          <span className="eyebrow">
            {item.category} · {item.style} · {item.space || item.space_type}
          </span>
          <h1>{item.title}</h1>
          <p className="lead">{item.caption}</p>
          {tips.length > 0 && (
            <div className="tip-box">
              <Sprout size={17} />
              <span>
                <b>A little thought</b>
                {tips.join(' ')}
              </span>
            </div>
          )}
          <div className="pin-image">
            <ResponsiveImage
              src={pinterestImageUrl(item.image, item.pin_image_url)}
              alt={`${item.title} — vertical Pinterest image`}
              width={1000}
              height={1500}
              sizes="(max-width: 700px) 100vw, 400px"
            />
            <span>PIN THIS IDEA · 1000 × 1500</span>
            <PinButton title={item.title} image={item.image} pinImage={item.pin_image_url} />
          </div>
          <ShareButtons title={item.title} image={item.image} pinImage={item.pin_image_url} />
          <a className="text-link" href="/gallery">
            ← Back to inspiration
          </a>
        </div>
      </article>
    </main>
  );
}

export default function ContentDetail({ type, slug, onItem, ShareButtons }) {
  const result = useContentItem(type, slug);
  useEffect(() => {
    onItem(result.item);
    return () => onItem(null);
  }, [onItem, result.item]);
  if (result.loading)
    return (
      <main className="subpage">
        <p className="wrap">Loading content…</p>
      </main>
    );
  if (!result.item)
    return (
      <main className="subpage">
        <div className="page-intro wrap">
          <span className="eyebrow">NOT FOUND</span>
          <h1>This idea has moved.</h1>
          <a className="text-link" href={type === 'posts' ? '/guides' : '/gallery'}>
            Back to {type === 'posts' ? 'guides' : 'inspiration'}
          </a>
        </div>
      </main>
    );
  return type === 'posts' ? (
    <ArticlePage article={result.item} ShareButtons={ShareButtons} />
  ) : (
    <GalleryDetailPage item={result.item} ShareButtons={ShareButtons} />
  );
}
