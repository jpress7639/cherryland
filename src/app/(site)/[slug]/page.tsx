import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { draftMode } from 'next/headers';
import { PageSections } from '@/components/PageSections';
import { getPage } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };

/**
 * Pages created in the Studio (document type "Page"). Built-in routes such as /about, /contact,
 * /services/* and /work/* are separate folders, so they always win over this catch-all.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { isEnabled } = await draftMode();
  const page = await getPage(slug, isEnabled);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    robots: page.hideFromSearch ? { index: false, follow: false } : undefined,
  };
}

export default async function CustomPageRoute({ params }: Props) {
  const { slug } = await params;
  const { isEnabled } = await draftMode();
  const page = await getPage(slug, isEnabled);
  if (!page) notFound();

  const hasHero = page.sections[0]?.type === 'hero';
  return (
    <>
      {!hasHero && (
        <section className="page-title">
          <div className="wrap">
            <h1 className="display about-hero__title">{page.title}</h1>
          </div>
        </section>
      )}
      <PageSections sections={page.sections} />
    </>
  );
}
