import type { Metadata } from 'next';
import Link from 'next/link';
import { BookmarkIcon, CheckIcon, HeartIcon, PlayIcon } from '@/components/Icons';
import { Logo } from '@/components/Logo';
import { PHOTOS, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/icon.svg` },
    { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL, description: SITE_DESCRIPTION },
  ],
};

const phones = [
  { img: PHOTOS.grill, dish: 'Charcoal chicken skewers', likes: '2.4K' },
  { img: PHOTOS.pizza, dish: 'Wood-fired margherita', likes: '8.1K' },
  { img: PHOTOS.bowl, dish: 'Roasted veg grain bowl', likes: '1.2K' },
];

const forDiners = [
  'Scroll a feed of short videos from restaurants',
  'Like a dish and save it to try later',
  'Open the restaurant behind any video',
];
const forRestaurants = [
  'Register with your address and contact details',
  'Upload a video with a dish name and description',
  'Put your food in front of people who are deciding what to eat',
];

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <header className="header">
        <div className="container header__in">
          <Logo />
          <div className="header__end">
            <Link href="/register?as=partner" className="header__link">
              For restaurants
            </Link>
            <Link href="/login" className="btn btn--line btn--sm">
              Log in
            </Link>
            <Link href="/register" className="btn btn--primary btn--sm">
              Sign up
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="container hero">
          <div className="hero__copy">
            <h1 className="hero__title">Watch the dish before you chase it.</h1>
            <p className="hero__lead">
              Bite is a feed of short videos from restaurants. See the food being made, like what looks
              good, save it for later, and find the kitchen behind it.
            </p>
            <div className="hero__cta">
              <Link href="/register" className="btn btn--primary">
                Start watching
              </Link>
              <Link href="/register?as=partner" className="btn btn--line">
                List your restaurant
              </Link>
            </div>
          </div>

          <div className="hero__stack" aria-hidden="true">
            {phones.map((p) => (
              <div key={p.dish} className="phone" style={{ backgroundImage: `url(${p.img})` }}>
                <span className="phone__play">
                  <PlayIcon size={22} />
                </span>
                <div className="phone__meta">
                  <span className="phone__dish">{p.dish}</span>
                  <span className="phone__likes">
                    <HeartIcon size={15} filled /> {p.likes}
                    <BookmarkIcon size={15} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="split" aria-labelledby="split-title">
          <div className="container">
            <h2 id="split-title" className="split__title">
              Built for people who eat and people who cook.
            </h2>
            <div className="split__grid">
              <div>
                <h3>Diners</h3>
                <ul className="ticks">
                  {forDiners.map((t) => (
                    <li key={t}>
                      <CheckIcon size={18} /> {t}
                    </li>
                  ))}
                </ul>
                <Link href="/register" className="btn btn--dark">
                  Create a diner account
                </Link>
              </div>
              <div>
                <h3>Restaurants</h3>
                <ul className="ticks">
                  {forRestaurants.map((t) => (
                    <li key={t}>
                      <CheckIcon size={18} /> {t}
                    </li>
                  ))}
                </ul>
                <Link href="/register?as=partner" className="btn btn--dark">
                  Create a restaurant account
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="band">
          <div className="container band__in">
            <h2>Hungry, or hosting?</h2>
            <div className="band__cta">
              <Link href="/register" className="btn btn--primary">
                Start watching
              </Link>
              <Link href="/login" className="btn btn--ghost-light">
                Log in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__in">
          <Logo />
          <nav aria-label="Footer" className="footer__nav">
            <Link href="/login">Log in</Link>
            <Link href="/register">Sign up</Link>
            <Link href="/register?as=partner">For restaurants</Link>
          </nav>
          <p className="muted">© 2026 Bite</p>
        </div>
      </footer>
    </>
  );
}
