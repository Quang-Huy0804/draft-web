import { defaultRequests, defaultWorkshop } from '@/lib/artisan/operations';
import type { WholesaleRequest, WorkshopPublic } from '@/lib/artisan/operations';
import { initialCatalog, localDate, type CatalogState } from '@/lib/artisan/data';
import { demoAccounts, seedCommunity, type ApplicationStatus, type CommunityNews, type CommunityState, type DemoSession, type PurchaseRequest } from './model';
import { adminPreviewAccount, adminPreviewEnabled } from './admin-preview';

export const communityKey = 'vcraft-community-v1';
export const catalogKey = 'bat-trang-catalog-v1';
const sessionKey = 'vcraft-demo-session-v1';
export const communityEvent = 'vcraft-community-change';

export function readSession(): DemoSession | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(sessionKey) || 'null');
    const account = demoAccounts.find(item => item.id === value?.id);
    if (!account || account.role !== value.role) return null;
    const { email: _, ...session } = account;
    return session;
  } catch { return null; }
}
export function loginDemo(email: string, password: string): DemoSession | null {
  const account = demoAccounts.find(item => item.email === email.trim().toLowerCase());
  if (!account) return null;
  if (password !== 'Demo2026!') throw new Error('Mật khẩu tài khoản mẫu chưa đúng.');
  const { email: _, ...session } = account;
  sessionStorage.setItem(sessionKey, JSON.stringify(session));
  window.dispatchEvent(new Event(communityEvent));
  return session;
}
export function logoutDemo() { sessionStorage.removeItem(sessionKey); window.dispatchEvent(new Event(communityEvent)); }
export function requireRole(role: DemoSession['role']): DemoSession {
  if (role === 'admin' && adminPreviewEnabled) return adminPreviewAccount;
  const session = readSession();
  if (!session || session.role !== role) throw new Error('Tài khoản hiện tại không có quyền thực hiện thao tác này.');
  return session;
}
export function readCommunity(): CommunityState {
  const raw = localStorage.getItem(communityKey);
  if (!raw) return seedCommunity();
  const state = JSON.parse(raw) as CommunityState;
  if (!Array.isArray(state.applications) || !Array.isArray(state.news) || typeof state.revision !== 'number') throw new Error('Dữ liệu cộng đồng không hợp lệ; dữ liệu cũ được giữ nguyên.');
  return state;
}
export function readSharedCatalog(): CatalogState {
  const raw = localStorage.getItem(catalogKey);
  const state = raw ? JSON.parse(raw) as CatalogState : structuredClone(initialCatalog);
  if (!Array.isArray(state.products) || !Array.isArray(state.lots)) throw new Error('Dữ liệu xưởng không hợp lệ.');
  return { workshop: defaultWorkshop, requests: structuredClone(defaultRequests), ...state, logs: state.logs ?? [], deletedProducts: state.deletedProducts ?? [], lots: state.lots.map(lot => ({ ...lot, history: lot.history ?? [] })) };
}
function changed() { window.dispatchEvent(new Event(communityEvent)); }
function persist(state: CommunityState) { localStorage.setItem(communityKey, JSON.stringify(state)); changed(); }
function revisionCheck(state: CommunityState, expected: number) {
  if (state.revision !== expected) throw new Error('Dữ liệu đã thay đổi ở phiên khác. Đã tải trạng thái mới; hãy kiểm tra trước khi thử lại.');
}
export function decideApplication(id: string, expectedRevision: number, status: Exclude<ApplicationStatus, 'pending'>, note: string) {
  const admin = requireRole('admin');
  const state = readCommunity();
  const app = state.applications.find(item => item.id === id);
  if (!app || app.revision !== expectedRevision || app.status !== 'pending') throw new Error('Hồ sơ đã được xử lý hoặc gửi lại ở phiên khác. Hãy tải lại trạng thái mới.');
  if (status !== 'approved' && !note.trim()) throw new Error('Vui lòng nhập lý do cụ thể.');
  app.status = status; app.note = note.trim(); app.processedAt = new Date().toISOString(); app.processedBy = admin.name; app.revision++;
  state.revision++; persist(state);
}
export function submitApplication(workshop: WorkshopPublic, licenses: string[]) {
  const session = requireRole('artisan');
  if (session.workshopId !== workshop.id) throw new Error('Chỉ gửi hồ sơ của xưởng đang đăng nhập.');
  if (![workshop.name, workshop.representative, workshop.address].every(value => value.trim()) || !workshop.photos.length) throw new Error('Hồ sơ cần tên xưởng, đại diện, địa chỉ và ít nhất một ảnh xưởng.');
  const state = readCommunity();
  const previous = state.applications.find(item => item.id === workshop.id);
  if (previous && ['pending', 'approved'].includes(previous.status)) throw new Error('Hồ sơ đang chờ duyệt hoặc đã được duyệt; không tạo hồ sơ trùng.');
  const next = { id: workshop.id, accountId: session.id, revision: (previous?.revision ?? 0) + 1, submittedAt: new Date().toISOString(), status: 'pending' as const, workshop: structuredClone(workshop), licenses: [...licenses], note: '' };
  state.applications = [...state.applications.filter(item => item.id !== workshop.id), next];
  state.revision++; persist(state);
}
export function saveNews(news: CommunityNews, expected: number) {
  requireRole('admin'); const state = readCommunity(); revisionCheck(state, expected);
  if (!news.title.trim()) throw new Error('Tiêu đề không được để trống.');
  if (news.status === 'published' && (!news.summary.trim() || !news.content.trim())) throw new Error('Khi đăng tin cần có tiêu đề, tóm tắt và nội dung.');
  const updatedAt = new Date().toISOString();
  const next = { ...news, title: news.title.trim(), updatedAt, publishedAt: news.status === 'published' ? news.publishedAt || updatedAt : news.publishedAt };
  state.news = [...state.news.filter(item => item.id !== next.id), next]; state.revision++; persist(state);
}
export function readPurchaseRequests(): PurchaseRequest[] {
  const catalog = readSharedCatalog();
  if (catalog.communityRequests) return catalog.communityRequests;
  const sources = new Map<string, PurchaseRequest>();
  for (const request of catalog.requests ?? []) {
    const id = request.sourceId || request.id;
    sources.set(id, { id, buyerId: 'buyer-demo', customer: request.customer, item: request.item, quantity: request.quantity, deadline: request.deadline, description: request.description, sentAt: '2026-11-27T07:00:00Z' });
  }
  sources.set('RFQ-5000', { id: 'RFQ-5000', buyerId: 'buyer-demo', customer: 'Khách hàng mẫu', item: '5.000 cốc gốm in logo', quantity: 5000, deadline: '2027-01-15', description: 'Cốc men trắng, in logo một màu, đóng hộp. Cần xưởng phù hợp để chào giá.', sentAt: '2026-11-27T08:00:00Z' });
  return Array.from(sources.values());
}
export function dispatchRequest(sourceId: string, workshopIds: string[]) {
  requireRole('admin');
  if (!workshopIds.length) throw new Error('Chọn ít nhất một hộ đã được duyệt.');
  const applications = readCommunity().applications;
  if (workshopIds.some(id => !applications.some(app => app.id === id && app.status === 'approved'))) throw new Error('Chỉ chuyển yêu cầu đến hộ đã được duyệt.');
  const sources = readPurchaseRequests(); const source = sources.find(item => item.id === sourceId);
  if (!source) throw new Error('Không tìm thấy yêu cầu.');
  const catalog = readSharedCatalog(); catalog.communityRequests = sources; catalog.requests ??= [];
  for (const workshopId of new Set(workshopIds)) {
    if (catalog.requests.some(item => (item.sourceId || item.id) === sourceId && item.workshopId === workshopId)) continue;
    catalog.requests.push({ id: `${sourceId}@${workshopId}`, sourceId, workshopId, customer: source.customer, contactId: 'moc', item: source.item, quantity: source.quantity, deadline: source.deadline, description: source.description, status: 'received', updates: [{ at: new Date().toISOString(), text: 'Ban quản lý chuyển yêu cầu tới xưởng.' }] });
  }
  localStorage.setItem(catalogKey, JSON.stringify(catalog)); changed();
}
export function createPurchaseRequest(input: Pick<PurchaseRequest, 'item' | 'quantity' | 'deadline' | 'description'>) {
  const buyer = requireRole('buyer');
  const date = new Date(`${input.deadline}T00:00:00Z`);
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(input.deadline) && Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === input.deadline;
  if (!input.item.trim() || !input.description.trim() || !Number.isSafeInteger(input.quantity) || input.quantity <= 0 || !validDate || input.deadline < localDate()) throw new Error('Nhập mặt hàng, số lượng nguyên dương, hạn giao và mô tả hợp lệ.');
  const sources = readPurchaseRequests();
  const request: PurchaseRequest = { ...input, id: `RFQ-${crypto.randomUUID().slice(0, 8)}`, buyerId: buyer.id, customer: buyer.name, sentAt: new Date().toISOString() };
  const catalog = readSharedCatalog(); catalog.communityRequests = [...sources, request];
  localStorage.setItem(catalogKey, JSON.stringify(catalog)); changed(); return request.id;
}
export function acceptOffer(deliveryId: string) {
  const buyer = requireRole('buyer'); const sourceRequests = readPurchaseRequests(); const catalog = readSharedCatalog();
  const offer = catalog.requests?.find(item => item.id === deliveryId);
  if (!offer || !offer.offer || offer.status !== 'offered' || !sourceRequests.some(item => item.id === (offer.sourceId || offer.id) && item.buyerId === buyer.id)) throw new Error('Báo giá không còn khả dụng hoặc không thuộc yêu cầu của bạn.');
  if (catalog.requests?.some(item => (item.sourceId || item.id) === (offer.sourceId || offer.id) && ['accepted', 'production', 'delivered'].includes(item.status))) throw new Error('Demo hiện hỗ trợ chọn một xưởng cho toàn yêu cầu.');
  offer.status = 'accepted'; offer.updates.push({ at: new Date().toISOString(), text: 'Khách hàng đã chấp nhận báo giá.' });
  localStorage.setItem(catalogKey, JSON.stringify(catalog)); changed();
}
export function currentWorkshopId() { const session = readSession(); return session?.role === 'artisan' ? session.workshopId! : defaultWorkshop.id; }
export function canArtisanBid(id: string) { return readCommunity().applications.some(item => item.id === id && item.status === 'approved'); }
