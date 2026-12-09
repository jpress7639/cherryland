'use client';

import { Suspense } from 'react';
import { Studio } from 'sanity';
import config from '../../../../sanity.config';

export default function StudioPage() {
  return (
    <Suspense fallback={null}>
      <Studio config={config} />
    </Suspense>
  );
}