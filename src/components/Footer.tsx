import Link from 'next/link';
import Image from 'next/image';
import { getServices } from '@/lib/content';

export async function Footer() {
  const services = await getServices();
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__inner">
        <Link href="/" className="site-footer__logo" aria-label="Cherryland, home">
          <Image
            src="/brand/cl-footer-logo.svg"
            alt="Cherryland"
            width={240}
            height={60}
            className="site-footer__logo-img"
          />
        </Link>
        <div className="site-footer__col">
          <h4>Services</h4>
          {services.map((s) => (
            <Link key={s.slug} href={`/services/${s.slug}`}>
              {s.name}
            </Link>
          ))}
        </div>
        <div className="site-footer__col">
          <h4>Our Work</h4>
          <Link href="/music">Music</Link>
          <Link href="/brands">Brands</Link>
          <Link href="/politics">Politics</Link>
        </div>
        <div className="site-footer__col">
          <h4>Connect</h4>
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact</Link>
          <a href="https://www.instagram.com/wearecherryland?utm_source=website_link">Instagram</a>
          <a href="mailto:hq@cherryland.la">Email</a>
        </div>
      </div>
      <div className="wrap site-footer__legal">
        <span>© Cherryland 2027</span>
        <span>Los Angeles, CA</span>
        <span>Site by Kaleidoscopic Press</span>
      </div>
    </footer>
  );
}
