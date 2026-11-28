import type { LatLngTuple } from 'leaflet';
import mapArea from './village-map-area.json';

export const villageMapBounds = mapArea.bounds as [LatLngTuple, LatLngTuple];
// Đường bao tham khảo được căn theo các giao lộ trên OpenStreetMap.
export const villageBoundary = mapArea.boundary as LatLngTuple[];

// Tọa độ minh họa để thử bản đồ. Các ID trỏ đến danh mục xưởng mẫu.
export const sampleWorkshopLocations = [
  { artisanId: 3, position: { lat: 20.9789, lng: 105.9131 } },
  { artisanId: 8, position: { lat: 20.976, lng: 105.9142 } },
  { artisanId: 6, position: { lat: 20.9777, lng: 105.9166 } },
];

export const reviewStars = [5, 4, 3, 2, 1] as const;

type ReviewStars = (typeof reviewStars)[number];
type WorkshopReviews = {
  counts: Record<ReviewStars, number>;
  recent: {
    id: number;
    name: string;
    age: string;
    avatar: string;
    rating: ReviewStars;
    comment: string;
  }[];
};

// Dữ liệu hư cấu để minh họa tab đánh giá trong hồ sơ xưởng.
export const sampleWorkshopReviews: Partial<Record<number, WorkshopReviews>> = {
  3: {
    counts: { 5: 30, 4: 5, 3: 1, 2: 0, 1: 0 },
    recent: [
      {
        id: 1, name: 'Minh Anh', age: '2 tuần trước', rating: 5,
        avatar: '/media/nghe-nhan-men-lam.jpg',
        comment: 'Mình được xem cách vẽ tay trên đĩa gốm. Nét men lam nhìn gần rất tinh xảo.',
      },
      {
        id: 2, name: 'Quang Huy', age: '1 tháng trước', rating: 4,
        avatar: '/media/nghe-nhan-mai-ngoi.webp',
        comment: 'Nghệ nhân thân thiện, chia sẻ nhiều về nghề. Rất đáng ghé thăm!',
      },
      {
        id: 7, name: 'Thu Hà', age: '2 tháng trước', rating: 5,
        avatar: '/media/nghe-nhan-ve-tay.jpg',
        comment: 'Mình chọn một chiếc đĩa cá chép làm quà. Xưởng giải thích rất kỹ cách giữ lớp men khi sử dụng.',
      },
    ],
  },
  8: {
    counts: { 5: 19, 4: 6, 3: 2, 2: 0, 1: 0 },
    recent: [
      {
        id: 3, name: 'Ngọc Linh', age: '1 tuần trước', rating: 5,
        avatar: '/media/nghe-nhan-cham-khac.jpg',
        comment: 'Đèn gốm lên ánh sáng rất ấm. Mình thích những hoa văn được khoét bằng tay.',
      },
      {
        id: 4, name: 'Gia Bảo', age: '3 tuần trước', rating: 4,
        avatar: '/media/cau-chuyen-lang-ben-song.webp',
        comment: 'Xưởng tư vấn mẫu đèn kỹ và đóng gói cẩn thận. Mình nhận hàng nguyên vẹn.',
      },
      {
        id: 8, name: 'Phương Trang', age: '1 tháng trước', rating: 5,
        avatar: '/media/nghe-nhan-xuong-gom.jpg',
        comment: 'Mình mua đèn cho góc đọc sách. Buổi tối, ánh sáng xuyên qua các lỗ nhỏ tạo bóng rất đẹp.',
      },
    ],
  },
  6: {
    counts: { 5: 18, 4: 4, 3: 1, 2: 1, 1: 0 },
    recent: [
      {
        id: 5, name: 'Anh Thư', age: '2 tuần trước', rating: 5,
        avatar: '/media/nghe-nhan-hoa-men-lam.jpg',
        comment: 'Bộ bát đĩa chắc tay, lớp men mịn. Hoa văn men lam nhìn rất đẹp trên bàn ăn.',
      },
      {
        id: 6, name: 'Hoàng Nam', age: '1 tháng trước', rating: 4,
        avatar: '/media/cau-chuyen-qua-lua.webp',
        comment: 'Bát dùng hằng ngày rất tiện. Xưởng bọc kỹ từng chiếc trước khi giao.',
      },
      {
        id: 9, name: 'Mai Chi', age: '2 tháng trước', rating: 5,
        avatar: '/media/nghe-nhan-dia-ca-chep.webp',
        comment: 'Mình chọn bộ bát men lam cho bữa cơm gia đình. Các nét vẽ tay trên mỗi chiếc hơi khác nhau, nhìn rất thích.',
      },
    ],
  },
};
