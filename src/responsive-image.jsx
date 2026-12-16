const RESPONSIVE_WIDTHS = [360, 640, 960, 1280, 1600, 1920];

function optimizedImageUrl(src, candidateWidth, targetWidth, targetHeight, format) {
  const candidateHeight = Math.max(1, Math.round((candidateWidth * targetHeight) / targetWidth));
  try {
    const url = new URL(src, window.location.origin);
    url.hash = '';
    if (url.hostname === 'images.unsplash.com') {
      url.searchParams.set('fit', 'crop');
      url.searchParams.set('w', String(candidateWidth));
      url.searchParams.set('h', String(candidateHeight));
      if (format === 'origin') {
        url.searchParams.set('auto', 'format');
        url.searchParams.delete('fm');
      } else {
        url.searchParams.delete('auto');
        url.searchParams.set('fm', format);
      }
      url.searchParams.set('q', '82');
      return url.toString();
    }
    if (url.pathname.includes('/storage/v1/object/public/site-images/')) {
      url.pathname = url.pathname.replace(
        '/storage/v1/object/public/',
        '/storage/v1/render/image/public/',
      );
    }
    if (url.pathname.includes('/storage/v1/render/image/public/site-images/')) {
      url.searchParams.set('width', String(candidateWidth));
      url.searchParams.set('height', String(candidateHeight));
      url.searchParams.set('resize', 'cover');
      url.searchParams.set('quality', '82');
      url.searchParams.set('format', format === 'origin' ? 'origin' : format);
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function createSrcSet(src, width, height, format) {
  return RESPONSIVE_WIDTHS.map((candidate) => {
    const url = optimizedImageUrl(src, candidate, width, height, format);
    return url ? `${url} ${candidate}w` : null;
  })
    .filter(Boolean)
    .join(', ');
}

export default function ResponsiveImage({
  src,
  alt,
  eager = false,
  width = 1200,
  height = 800,
  sizes = '(max-width: 700px) 100vw, (max-width: 1200px) 80vw, 1200px',
  className = '',
}) {
  const avifSrcSet = createSrcSet(src, width, height, 'avif');
  const webpSrcSet = createSrcSet(src, width, height, 'webp');
  const fallbackSrcSet = createSrcSet(src, width, height, 'origin');
  const fallbackSrc = optimizedImageUrl(src, Math.min(width, 1280), width, height, 'origin') || src;
  return (
    <picture className={`responsive-picture ${className}`.trim()}>
      {avifSrcSet && <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} />}
      {webpSrcSet && <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />}
      <img
        src={fallbackSrc}
        srcSet={fallbackSrcSet || undefined}
        sizes={fallbackSrcSet ? sizes : undefined}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
      />
    </picture>
  );
}
