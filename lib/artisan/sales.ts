import { initialCatalog } from './data';
export const orderStatuses = ['Hoàn tất', 'Đang giao', 'Đang xác nhận vận chuyển', 'Đã hủy'];
// Stable sample orders remain independent of edits to the workshop catalog.
export function generateOrders(dates: string[]) {
  return dates.flatMap(date => {
    const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000);
    return orderStatuses.map((status, i) => ({ id: `DH-${date.replaceAll('-', '')}-${i + 1}`, date, status, product: initialCatalog.products[((day + i) % 10 + 10) % 10], quantity: 1 + ((day + i) % 3 + 3) % 3, customer: ['Mai Anh', 'Trà quán Mộc', 'Minh Trang', 'Hoàng Nam'][i], time: ['09:15', '11:30', '14:20', '16:45'][i] }));
  });
}
export type SampleOrder = ReturnType<typeof generateOrders>[number];
export function dateRange(start: string, end: string) {
  const first = Date.parse(`${start}T00:00:00Z`); const last = Date.parse(`${end}T00:00:00Z`);
  if (!Number.isFinite(first) || !Number.isFinite(last) || last < first) throw new Error('Ngày kết thúc phải từ ngày bắt đầu trở đi.');
  const count = (last - first) / 86400000 + 1;
  if (count > 366) throw new Error('Chọn tối đa 366 ngày cho báo cáo demo.');
  return Array.from({ length: count }, (_, i) => new Date(first + i * 86400000).toISOString().slice(0, 10));
}
