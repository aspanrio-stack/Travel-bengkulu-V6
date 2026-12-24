'use client';
import { useEffect } from 'react';

export default function TandaiDibaca({ id }: { id: string }) {
  useEffect(() => {
    fetch('/api/inbox', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) }).catch(() => {});
  }, [id]);
  return null;
}
