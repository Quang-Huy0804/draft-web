import { products } from './products';

export const visitOptions = ['Đón khách tham quan', 'Chưa mở cửa tham quan'] as const;
export const generationOptions = ['Từ 3 thế hệ trở lên', '2 thế hệ', 'Thế hệ đầu'] as const;
export const specialtyOptions = ['Gốm gia dụng', 'Gốm trang trí', 'Gốm nghệ thuật', 'Gốm quà tặng'] as const;

export type WorkshopPhoto = { src: string; alt: string; position?: string };
type DirectoryExample = {
  id: number;
  photos: [WorkshopPhoto, ...WorkshopPhoto[]];
  specialty: (typeof specialtyOptions)[number];
  visit: boolean;
  generations: number;
  summary: string;
};

// Visit status and generations are sample data for the directory design.
// Photography: real documentary photos from Bát Tràng & Vietnamese pottery villages (Wikimedia Commons / Flickr CC BY-SA).
const examples: DirectoryExample[] = [
  {
    id: 3,
    specialty: specialtyOptions[1],
    visit: true,
    generations: 4,
    photos: [
      {
        src: '/media/artisans-real/minh-tam-01.webp',
        alt: 'Nghệ nhân vẽ hoa văn thủ công lên phôi gốm trắng tại làng gốm Bát Tràng',
        position: 'center 26%',
      },
      {
        src: '/media/artisans-real/minh-tam-02.webp',
        alt: 'Trưng bày các mẫu đĩa gốm trang trí vẽ tay truyền thống tại Bát Tràng',
        position: 'center center',
      },
      {
        src: '/media/artisans-real/minh-tam-03.webp',
        alt: 'Không gian trưng bày gốm trang trí truyền thống của xưởng tại Bát Tràng',
        position: 'center center',
      },
    ],
    summary: 'Gốm trang trí với họa tiết cá chép và sóng nước trên nền men lam, gìn giữ kỹ thuật vẽ lam qua bốn thế hệ.',
  },
  {
    id: 1,
    specialty: specialtyOptions[1],
    visit: true,
    generations: 1,
    photos: [
      {
        src: '/media/artisans-real/phuc-loc-01.webp',
        alt: 'Người thợ gốm Bát Tràng tạo dáng bình gốm cao trên bàn xoay',
        position: 'center 16%',
      },
      {
        src: '/media/artisans-real/phuc-loc-02.webp',
        alt: 'Nghệ nhân tỉ mỉ hoàn thiện hàng trăm bình hoa gốm mộc trong xưởng Bát Tràng',
        position: 'center 42%',
      },
    ],
    summary: 'Bình hoa men lam vẽ tay họa tiết sen thanh thoát trên nền gốm trắng ngà.',
  },
  {
    id: 8,
    specialty: specialtyOptions[3],
    visit: true,
    generations: 3,
    photos: [
      {
        src: '/media/artisans-real/nhat-quang-01.webp',
        alt: 'Cận cảnh đôi tay người thợ Bát Tràng dùng dao gọt tinh chỉnh hoa văn trên bàn xoay',
        position: 'center center',
      },
      {
        src: '/media/artisans-real/nhat-quang-02.webp',
        alt: 'Các sản phẩm gốm khắc chìm hoa văn lá sen tinh xảo tại xưởng Bát Tràng',
        position: 'center center',
      },
    ],
    summary: 'Đèn gốm khoét lỗ và chạm khắc thủ công, để ánh sáng ấm áp len qua từng họa tiết hoa lá.',
  },
  {
    id: 2,
    specialty: specialtyOptions[0],
    visit: true,
    generations: 3,
    photos: [
      {
        src: '/media/artisans-real/nguyen-van-hoa-01.webp',
        alt: 'Người thợ Bát Tràng tráng men thủ công từng chiếc ấm trà và chén sứ',
        position: 'center 12%',
      },
      {
        src: '/media/artisans-real/nguyen-van-hoa-02.webp',
        alt: 'Những chồng ấm trà gốm mộc xếp ngay ngắn chờ vẽ tay và tráng men tại Bát Tràng',
        position: 'center center',
      },
      {
        src: '/media/artisans-real/nguyen-van-hoa-03.webp',
        alt: 'Kệ trưng bày các bộ ấm chén thủ công đa dạng sắc men tại làng gốm Bát Tràng',
        position: 'center center',
      },
    ],
    summary: 'Nét cọ vẽ tay đưa phong cảnh bến nước, mái đình làng Việt lên từng bộ ấm chén thưởng trà.',
  },
  {
    id: 5,
    specialty: specialtyOptions[1],
    visit: true,
    generations: 4,
    photos: [
      {
        src: '/media/artisans-real/gia-hung-01.webp',
        alt: 'Các thành viên hộ gia đình làm gốm Bát Tràng cùng hoàn thiện bình gốm trong xưởng',
        position: 'center 35%',
      },
      {
        src: '/media/artisans-real/gia-hung-02.webp',
        alt: 'Xưởng gốm gia đình với hàng trăm dáng bình mộc phơi khô trước khi đắp nổi và tráng men',
        position: 'center center',
      },
    ],
    summary: 'Gốm trang trí với hoa sen đắp nổi thủ công trên nền men ngà, dáng bình đầy đặn và mộc mạc.',
  },
  {
    id: 7,
    specialty: specialtyOptions[2],
    visit: false,
    generations: 2,
    photos: [
      {
        src: '/media/artisans-real/le-van-quang-01.webp',
        alt: 'Nghệ nhân tạo hình và chạm khắc chi tiết nổi thủ công trên tượng đất sét',
        position: 'center 24%',
      },
      {
        src: '/media/artisans-real/le-van-quang-02.webp',
        alt: 'Đôi tay người thợ tỉa gọt chi tiết phôi gốm mộc trên bàn xoay thủ công',
        position: 'center center',
      },
    ],
    summary: 'Tượng gốm tạo hình và đắp nổi thủ công, kết hợp sắc men trầm cùng đường nét khỏe khoắn.',
  },
  {
    id: 4,
    specialty: specialtyOptions[2],
    visit: false,
    generations: 1,
    photos: [
      {
        src: '/media/artisans-real/phuc-loc-03.webp',
        alt: 'Các dáng bình và chóe gốm vẽ tay trong ánh sáng tự nhiên tại xưởng Bát Tràng',
        position: 'center center',
      },
      {
        src: '/media/artisans-real/tran-thi-mai-02.webp',
        alt: 'Các dáng bình và chóe mộc xếp đều trong xưởng gốm Bát Tràng trước công đoạn tráng men',
        position: 'center center',
      },
    ],
    summary: 'Chóe gốm mang mạng vân rạn cổ độc bản, kết tinh tự nhiên khi lớp men nguội sau nung.',
  },
  {
    id: 6,
    specialty: specialtyOptions[0],
    visit: false,
    generations: 2,
    photos: [
      {
        src: '/media/artisans-real/duc-thinh-01.webp',
        alt: 'Kệ bát đĩa men lam truyền thống xếp ngăn nắp trong xưởng gốm Bát Tràng',
        position: 'center center',
      },
      {
        src: '/media/artisans-real/duc-thinh-02.webp',
        alt: 'Bộ bát đĩa gốm gia dụng men lam và men nâu dưới ánh sáng tự nhiên tại xưởng',
        position: 'center center',
      },
      {
        src: '/media/artisans-real/duc-thinh-03.webp',
        alt: 'Không gian xưởng sản xuất truyền thống với chồng bao nung và gốm mộc tại Bát Tràng',
        position: 'center center',
      },
    ],
    summary: 'Bát đĩa dùng hằng ngày với hoa văn men lam truyền thống, nung ở nhiệt độ cao bền đẹp.',
  },
];

export const artisanDirectory = examples.flatMap(example => {
  const product = products.find(item => item.id === example.id);
  if (!product) return [];

  const generation = example.generations >= 3
    ? generationOptions[0]
    : example.generations === 2 ? generationOptions[1] : generationOptions[2];

  return [{
    ...example,
    photos: example.photos,
    name: product.maker,
    sortName: product.maker.replace(/^(Nghệ nhân|Xưởng gốm) /, ''),
    product,
    status: visitOptions[example.visit ? 0 : 1],
    generation,
  }];
});

export type ArtisanProfile = (typeof artisanDirectory)[number];
