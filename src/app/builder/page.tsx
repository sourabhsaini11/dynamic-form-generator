'use client';

import { BuilderLayout } from '@/components/builder/BuilderLayout';
import { BuilderLoader } from '@/components/builder/BuilderLoader';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function BuilderContent() {
  const searchParams = useSearchParams();
  const formId = searchParams.get('id');

  return <BuilderLoader formId={formId} />;
}

export default function BuilderPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BuilderContent />
    </Suspense>
  );
}