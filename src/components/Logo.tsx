import Image from 'next/image';

export function Logo({ className }: { className?: string }) {
  return (
    <span className={`logo ${className ?? ''}`}>
      <Image
        src="/brand/cl-header-logo.svg"
        alt="Cherryland"
        width={420}
        height={70}
        priority
        className="logo__img"
      />
    </span>
  );
}