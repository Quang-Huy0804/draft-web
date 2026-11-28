import type { PurchaseRequest } from '@/lib/community/model';
import type { WorkshopPublic, WholesaleRequest, ProductionStep } from './operations';
export type WorkshopProduct = { productionJournal?: ProductionStep[]; id: string; images?: string[]; name: string; code: string; price: number; unit: string; image: string; description: string; visible: boolean; orderIds: string[]; hasTransactions?: boolean };
export type Lot = { timeline?: ProductionStep[]; status?: string; qrUrl?: string; id: string; productId: string; code: string; date: string; quantity: number; qrActive: boolean; history: { delta: number; reason: string; at: string }[] };
export type Journal = { id: string; at: string; action: string; target: string; details: string; deletedId?: string | null };
export type CatalogState = { communityRequests?: PurchaseRequest[]; reviews?: {id:string; product:string; customer:string; rating:number; text:string; reply:string}[]; workshop?: WorkshopPublic; requests?: WholesaleRequest[]; products: WorkshopProduct[]; lots: Lot[]; logs: Journal[]; deletedProducts: { id: string; product: WorkshopProduct; lots: Lot[]; at: string }[]; orders?: { productId?: string; items?: { productId: string }[] }[] };
export type Profile = { personal: string[]; business: string[]; avatar: string; licenses: string[]; submitted: boolean };
const names = ['Bình sen men lam 25 cm', 'Bộ ấm chén men rạn', 'Bát cơm men ngọc', 'Đĩa sen men trắng', 'Cốc quai men hỏa biến', 'Hũ trà nắp gốm', 'Khay mứt hoa đào', 'Lọ hoa dáng củ tỏi', 'Đèn xông tinh dầu', 'Ống đũa men nâu'];
const codes = ['BL-025', 'AC-012', 'BC-008', 'DS-016', 'CQ-021', 'HT-009', 'KM-015', 'LH-018', 'DX-006', 'OD-011'];
const prices = [450000, 680000, 85000, 160000, 120000, 230000, 390000, 320000, 190000, 95000];
const stocks = [20, 8, 36, 0, 18, 12, 6, 5, 0, 24];
export const initialCatalog: CatalogState = {
  products: names.map((name, index) => ({ id: `sample-${index + 1}`, name, code: codes[index], price: prices[index], unit: index === 1 || index === 6 ? 'bộ' : 'chiếc', image: `/media/artisan/products/product-${index + 1}.png`, description: '', visible: stocks[index] > 0, orderIds: [] })),
  lots: names.map((_, index) => ({ id: `lot-${index + 1}`, productId: `sample-${index + 1}`, code: `LO-${codes[index]}`, date: '2026-11-24', quantity: stocks[index], qrActive: false, history: [] })), logs: [], deletedProducts: [],
};
export const initialProfile: Profile = { personal: ['Nguyễn Thu An', 'Nữ', '1988-08-12', 'Bát Tràng, Hà Nội', ''], business: ['Gốm An Nhiên', 'Bát Tràng, Hà Nội', ''], avatar: '', licenses: [], submitted: false };
export function stock(state: CatalogState, id: string) { return state.lots.filter(lot => lot.productId === id).reduce((sum, lot) => sum + lot.quantity, 0); }
export function vietnamDate(iso: string) { return new Date(iso).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }); }
export function localDate() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
// Keep browser-demo storage small even when the source is a large phone photo.
export async function optimizeImage(data: string): Promise<string> {
  const image = new Image();
  image.src = data;
  try { await image.decode(); } catch { throw new Error('Không mở được ảnh. Hãy xuất ảnh sang JPG, PNG hoặc WebP rồi thử lại.'); }
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Trình duyệt chưa hỗ trợ xử lý ảnh.');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  let result = canvas.toDataURL('image/webp', 0.85);
  for (const quality of [0.75, 0.65, 0.55]) {
    if (result.length <= 220000) break;
    result = canvas.toDataURL('image/webp', quality);
  }
  // Also constrain noisy, detailed photos which do not compress well.
  while (result.length > 300000 && canvas.width > 700 && canvas.height > 700) {
    const copy = document.createElement('canvas');
    copy.width = canvas.width; copy.height = canvas.height;
    copy.getContext('2d')!.drawImage(canvas, 0, 0);
    canvas.width = Math.round(canvas.width * 0.8); canvas.height = Math.round(canvas.height * 0.8);
    context.drawImage(copy, 0, 0, canvas.width, canvas.height);
    result = canvas.toDataURL('image/webp', 0.7);
  }
  return result.length < data.length ? result : data;
}
export async function readImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Vui lòng chọn tệp ảnh.');
  if (file.size > 25 * 1024 * 1024) throw new Error('Ảnh quá lớn. Vui lòng chọn ảnh dưới 25 MB.');
  const data = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('Không đọc được ảnh.')); reader.readAsDataURL(file); });
  return optimizeImage(data);
}
