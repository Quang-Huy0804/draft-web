'use client';
import { useCallback, useEffect, useState } from 'react';
import type { DemoSession, CommunityState } from '@/lib/community/model';
import type { CatalogState } from '@/lib/artisan/data';
import { communityEvent, readCommunity, readSession, readSharedCatalog } from '@/lib/community/service';

export function useDemoSession() {
  const [session, setSession] = useState<DemoSession | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const load = () => { setSession(readSession()); setReady(true); };
    load(); window.addEventListener(communityEvent, load); window.addEventListener('storage', load);
    return () => { window.removeEventListener(communityEvent, load); window.removeEventListener('storage', load); };
  }, []);
  return { session, ready };
}
export function useCommunityData() {
  const [state, setState] = useState<CommunityState | null>(null);
  const [catalog, setCatalog] = useState<CatalogState | null>(null);
  const [error, setError] = useState(''); const [notice, setNotice] = useState('');
  const refresh = useCallback(() => {
    try { setState(readCommunity()); setCatalog(readSharedCatalog()); }
    catch (e) { setError(e instanceof Error ? e.message : 'Không đọc được dữ liệu.'); }
  }, []);
  useEffect(() => {
    refresh(); window.addEventListener(communityEvent, refresh); window.addEventListener('storage', refresh);
    return () => { window.removeEventListener(communityEvent, refresh); window.removeEventListener('storage', refresh); };
  }, [refresh]);
  function run(action: () => void, message: string) {
    setError(''); setNotice('');
    try { action(); refresh(); setNotice(message); return true; }
    catch (e) { setError(e instanceof Error ? e.message : 'Không lưu được. Nội dung đã nhập vẫn được giữ lại.'); refresh(); return false; }
  }
  return { state, catalog, error, notice, run, refresh };
}
