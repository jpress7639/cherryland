import Image from 'next/image';

type MediaProps = {
  image?: string;
  video?: string;
  alt?: string;
  sizes?: string;
  priority?: boolean;
};

export function Media({ image, video, alt = '', sizes, priority }: MediaProps) {
  if (video) {
    return (
      <video
        src={video}
        poster={image}
        muted
        loop
        playsInline
        autoPlay
        preload={priority ? 'auto' : 'metadata'}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />
    );
  }
  if (!image) return null;
  return <Image src={image} alt={alt} fill sizes={sizes} priority={priority} />;
}