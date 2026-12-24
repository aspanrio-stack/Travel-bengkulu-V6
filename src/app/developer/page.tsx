import type { Metadata } from 'next';
import { isDeveloper } from '@/lib/auth';
import DevPanel from './DevPanel';

export const metadata: Metadata = { title: 'Developer', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Page() {
  return <DevPanel loggedIn={await isDeveloper()} />;
}
