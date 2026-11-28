import { defaultWorkshop } from '@/lib/artisan/operations';
import type { WorkshopPublic } from '@/lib/artisan/operations';

export type Role = 'admin' | 'buyer' | 'artisan';
export type DemoSession = { id: string; name: string; role: Role; workshopId?: string };
export type ApplicationStatus = 'pending' | 'supplement' | 'approved' | 'rejected';
export type Application = {
  id: string; accountId: string; revision: number; submittedAt: string;
  status: ApplicationStatus; workshop: WorkshopPublic; licenses: string[];
  note: string; processedAt?: string; processedBy?: string;
};
export type NewsStatus = 'draft' | 'published' | 'withdrawn';
export type CommunityNews = {
  id: string; title: string; category: string; summary: string; content: string;
  image: string; status: NewsStatus; updatedAt: string; publishedAt?: string;
};
export type CommunityState = { revision: number; applications: Application[]; news: CommunityNews[] };
export type PurchaseRequest = {
  id: string; buyerId: string; customer: string; item: string; quantity: number;
  deadline: string; description: string; sentAt: string;
};
export const applicationLabels: Record<ApplicationStatus, string> = {
  pending: 'Chờ duyệt', supplement: 'Cần bổ sung', approved: 'Đã duyệt', rejected: 'Từ chối',
};
export const newsLabels: Record<NewsStatus, string> = { draft: 'Bản nháp', published: 'Đã đăng', withdrawn: 'Đã gỡ' };
export const categories = ['Giá nguyên liệu', 'Lịch cúp điện', 'Chính sách hỗ trợ', 'Hoạt động làng nghề'];
export const demoAccounts: (DemoSession & { email: string })[] = [
  { id: 'bql-demo', name: 'Nguyễn Minh — BQL (mẫu)', role: 'admin', email: 'admin@vcraft.demo' },
  { id: 'buyer-demo', name: 'Khách hàng mẫu', role: 'buyer', email: 'khach@vcraft.demo' },
  { id: 'artisan-an-nhien', name: 'Nguyễn Thu An (mẫu)', role: 'artisan', workshopId: defaultWorkshop.id, email: 'nghenhan@vcraft.demo' },
  { id: 'artisan-gia-hung', name: 'Đại diện Gia Hưng (mẫu)', role: 'artisan', workshopId: 'gia-hung-demo', email: 'giahung@vcraft.demo' },
  { id: 'artisan-phuc-loc', name: 'Đại diện Phúc Lộc (mẫu)', role: 'artisan', workshopId: 'phuc-loc-demo', email: 'phucloc@vcraft.demo' },
];
export function seedCommunity(): CommunityState {
  return {
    revision: 0,
    applications: [
      { id: defaultWorkshop.id, accountId: 'artisan-an-nhien', revision: 1, submittedAt: '2026-11-27T07:00:00Z', status: 'pending', workshop: structuredClone(defaultWorkshop), licenses: [], note: '' },
      ...['gia-hung', 'phuc-loc'].map((slug, index): Application => ({
        id: `${slug}-demo`, accountId: `artisan-${slug}`, revision: 1, submittedAt: '2026-11-26T07:00:00Z',
        status: 'approved', note: 'Hồ sơ hư cấu đã được xác minh để demo điều phối.',
        workshop: { ...structuredClone(defaultWorkshop), id: `${slug}-demo`, name: index ? 'Xưởng Phúc Lộc (mẫu)' : 'Xưởng Gia Hưng (mẫu)', representative: index ? 'Đại diện Phúc Lộc (mẫu)' : 'Đại diện Gia Hưng (mẫu)', contact: '' },
        licenses: [],
      })),
    ],
    news: [
      { id: 'lich-dien-mau', title: 'Lịch tạm ngừng cấp điện tại khu sản xuất (mẫu)', category: categories[1], summary: 'Thông tin minh họa để các hộ chủ động lịch nung.', content: 'Đây là thông báo hư cấu phục vụ demo. Các hộ kiểm tra lịch thực tế với đơn vị cung cấp điện trước khi lên kế hoạch sản xuất.', image: '/media/nghe-nhan-lo-nung.jpg', status: 'published', updatedAt: '2026-11-27T07:00:00Z', publishedAt: '2026-11-27T07:00:00Z' },
      { id: 'gia-dat-mau', title: 'Thông báo cập nhật giá đất sét (mẫu)', category: categories[0], summary: 'Bản nháp để Ban quản lý kiểm tra nội dung.', content: 'Nội dung giá nguyên liệu cần được xác nhận trước khi đăng. Đây là bản ghi demo, không cung cấp giá thực tế.', image: '', status: 'draft', updatedAt: '2026-11-27T07:00:00Z' },
    ],
  };
}
