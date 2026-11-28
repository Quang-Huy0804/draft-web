'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { initialCatalog, initialProfile, type CatalogState, type Profile } from '@/lib/artisan/data';

import { communityEvent, readSharedCatalog } from '@/lib/community/service';
import { defaultWorkshop, defaultRequests } from '@/lib/artisan/operations';

const catalogKey = 'bat-trang-catalog-v1';
const profileKey = 'bat-trang-profile-v1';
type WorkshopContext = { catalog: CatalogState; profile: Profile; ready: boolean; notice: string; notify: (message: string) => void; update: (edit: (draft: CatalogState) => void, action: string, target: string, details?: string, deletedId?: string) => boolean; saveProfile: (next: Profile) => boolean };
const Context = createContext<WorkshopContext | null>(null);
export function WorkshopProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<CatalogState>({ ...initialCatalog, workshop: defaultWorkshop, requests: defaultRequests });
  const [profile, setProfile] = useState(initialProfile);
  const [ready, setReady] = useState(false);
  const [notice, notify] = useState('');
  const [storageBlocked, setStorageBlocked] = useState(false);
  useEffect(() => {
    function load() {
      try {
        const raw = localStorage.getItem(catalogKey);
        if (raw) {
          const saved = JSON.parse(raw) as CatalogState;
          if (!Array.isArray(saved.products) || !Array.isArray(saved.lots) || saved.products.some(p => typeof p.id !== 'string' || typeof p.name !== 'string' || !Number.isFinite(p.price)) || saved.lots.some(l => typeof l.productId !== 'string' || !Number.isSafeInteger(l.quantity) || l.quantity < 0)) throw new Error('catalog');
          setCatalog({ workshop: defaultWorkshop, requests: defaultRequests, ...saved, products: saved.products.map(p => ({ ...p, image: p.image?.startsWith('images/') ? p.image.replace('images/', '/media/artisan/') : p.image })), lots: saved.lots.map(l => ({ ...l, history: l.history ?? [] })), logs: saved.logs ?? [], deletedProducts: saved.deletedProducts ?? [] });
        } else setCatalog({ ...initialCatalog, workshop: defaultWorkshop, requests: defaultRequests });
        const rawProfile = localStorage.getItem(profileKey);
        if (rawProfile) {
          const saved = JSON.parse(rawProfile);
          if (!Array.isArray(saved.personal) || !Array.isArray(saved.business)) throw new Error('profile');
          setProfile({ ...initialProfile, ...saved, licenses: saved.licenses ?? (saved.license ? [saved.license] : []), submitted: Boolean(saved.submitted) });
        } else setProfile(initialProfile);
        setStorageBlocked(false);
      } catch { setStorageBlocked(true); notify('Không đọc được dữ liệu đã lưu. Dữ liệu cũ được giữ nguyên; hãy kiểm tra bộ nhớ trình duyệt trước khi lưu.'); }
      setReady(true);
    }
    load();
    function sync(event: StorageEvent) { if (event.key === catalogKey || event.key === profileKey || event.key === null) load(); }
    window.addEventListener('storage', sync); window.addEventListener(communityEvent, load); return () => { window.removeEventListener('storage', sync); window.removeEventListener(communityEvent, load); };
  }, []);
  function persist(key: string, value: unknown) {
    if (!ready || storageBlocked) { notify('Chưa thể lưu dữ liệu. Hãy kiểm tra bộ nhớ trình duyệt.'); return false; }
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { notify('Chưa lưu được: bộ nhớ trình duyệt có thể đã đầy hoặc bị chặn. Nội dung hiện tại vẫn được giữ lại.'); return false; }
  }
  function update(edit: (draft: CatalogState) => void, action: string, target: string, details = '', deletedId?: string) {
    let next: CatalogState;
    try { next = structuredClone(readSharedCatalog()); edit(next); } catch (error) { notify(error instanceof Error ? error.message : 'Không thể cập nhật trạng thái hiện tại.'); return false; }
    next.logs.push({ id: crypto.randomUUID(), at: new Date().toISOString(), action, target, details, deletedId });
    if (!persist(catalogKey, next)) return false;
    setCatalog(next); notify(`${action} thành công.`); return true;
  }
  function saveProfile(next: Profile) { if (!persist(profileKey, next)) return false; setProfile(next); notify('Đã lưu hồ sơ trên thiết bị.'); return true; }
  return <Context.Provider value={{ catalog, profile, ready, notice, notify, update, saveProfile }}>{children}</Context.Provider>;
}
export function useWorkshop() { const value = useContext(Context); if (!value) throw new Error('WorkshopProvider is required'); return value; }
