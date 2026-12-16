import { Pin } from 'lucide-react';

export function pinterestImageUrl(image, dedicatedPin) {
  if (dedicatedPin) return dedicatedPin;
  if (!image) return '';
  try {
    const url = new URL(image);
    url.hash = '';
    if (url.hostname === 'images.unsplash.com') {
      url.searchParams.set('auto', 'format');
      url.searchParams.set('fit', 'crop');
      url.searchParams.set('crop', 'entropy');
      url.searchParams.set('w', '1000');
      url.searchParams.set('h', '1500');
      url.searchParams.set('q', '85');
    } else if (url.pathname.includes('/storage/v1/object/public/site-images/')) {
      url.pathname = url.pathname.replace(
        '/storage/v1/object/public/',
        '/storage/v1/render/image/public/',
      );
      url.searchParams.set('width', '1000');
      url.searchParams.set('height', '1500');
      url.searchParams.set('resize', 'cover');
      url.searchParams.set('quality', '85');
    }
    return url.toString();
  } catch {
    return image;
  }
}

export function PinButton({ title, image, pinImage }) {
  const sharePage = new URL(window.location.href);
  sharePage.searchParams.set('utm_source', 'pinterest');
  const media = pinterestImageUrl(image, pinImage);
  const url = `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(sharePage.toString())}${media ? `&media=${encodeURIComponent(media)}` : ''}&description=${encodeURIComponent(title)}`;
  return (
    <button
      type="button"
      className="pin-save"
      aria-label={`Save ${title} to Pinterest`}
      title={`Save ${title} to Pinterest`}
      onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
    >
      <Pin size={14} />
      <span>Save</span>
    </button>
  );
}
