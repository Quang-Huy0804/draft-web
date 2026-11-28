export type Product = {
  id: number; name: string; maker: string; category: string; technique: string;
  price: number | null; available: boolean; x: number; y: number; cropHeight: number; description: string;
  image: string; imagePosition?: string;
};

export const products: Product[] = [
  { id: 1, name: 'Bình hoa men lam họa sen', maker: 'Xưởng gốm Phúc Lộc', category: 'Bình gốm', technique: 'Men lam', price: 3200000, available: true, x: 371, y: 369, cropHeight: 217, image: '/media/products/binh-hoa-men-lam-hoa-sen.webp', imagePosition: '50% 50%', description: 'Dáng bình thanh thoát, họa tiết hoa sen được vẽ tay bằng men lam trên nền gốm trắng ngà. Một điểm nhấn bình yên cho không gian sống.' },
  { id: 2, name: 'Bộ ấm chén cảnh làng', maker: 'Nghệ nhân Nguyễn Văn Hòa', category: 'Ấm chén', technique: 'Vẽ tay', price: 1850000, available: true, x: 656, y: 369, cropHeight: 217, image: '/media/products/bo-am-chen-canh-lang.webp', imagePosition: '50% 50%', description: 'Nếp làng Việt hiện lên trên từng nét vẽ. Bộ ấm cùng sáu chén được chế tác thủ công, mang sự ấm áp vào mỗi buổi thưởng trà.' },
  { id: 3, name: 'Đĩa trang trí Cá chép', maker: 'Xưởng gốm Minh Tâm', category: 'Gốm trang trí', technique: 'Men lam', price: 2600000, available: true, x: 941, y: 369, cropHeight: 217, image: '/media/products/dia-trang-tri-ca-chep.webp', imagePosition: '50% 50%', description: 'Họa tiết cá chép quần tụ giữa sóng nước, gửi gắm lời chúc sung túc. Sắc men lam truyền thống tạo nên chiều sâu riêng cho tác phẩm.' },
  { id: 4, name: 'Chóe men rạn cổ', maker: 'Nghệ nhân Trần Thị Mai', category: 'Gốm nghệ thuật', technique: 'Men rạn', price: null, available: false, x: 1226, y: 369, cropHeight: 217, image: '/media/products/choe-men-ran-co.webp', imagePosition: '50% 50%', description: 'Những đường rạn tự nhiên kết tinh sau quá trình nung, làm nên vẻ đẹp độc bản. Tác phẩm được chế tác theo đơn đặt hàng.' },
  { id: 5, name: 'Bình gốm đắp nổi hoa sen', maker: 'Xưởng gốm Gia Hưng', category: 'Bình gốm', technique: 'Đắp nổi', price: 4500000, available: true, x: 371, y: 755, cropHeight: 187, image: '/media/products/binh-gom-dap-noi-hoa-sen.webp', imagePosition: '50% 50%', description: 'Từng cánh sen được đắp nổi thủ công, mềm mại trên nền men ngà. Dáng bình đầy đặn gợi vẻ đẹp mộc mạc của gốm Việt.' },
  { id: 6, name: 'Bát ăn cơm men lam', maker: 'Xưởng gốm Đức Thịnh', category: 'Bát đĩa', technique: 'Men lam', price: 480000, available: true, x: 656, y: 755, cropHeight: 187, image: '/media/products/bat-an-com-men-lam.webp', imagePosition: '50% 50%', description: 'Bộ bát với hoa văn men lam duyên dáng, dành cho bữa cơm gia đình. Gốm được nung ở nhiệt độ cao, bền đẹp và dễ chăm sóc.' },
  { id: 7, name: 'Tượng ngựa gốm Bát Tràng', maker: 'Nghệ nhân Lê Văn Quang', category: 'Gốm nghệ thuật', technique: 'Đắp nổi', price: 5600000, available: true, x: 941, y: 755, cropHeight: 187, image: '/media/products/tuong-ngua-gom-bat-trang.webp', imagePosition: '50% 50%', description: 'Dáng ngựa kiêu hãnh trong sắc men xanh trầm, điểm xuyết hoa văn tinh xảo. Biểu tượng của sức bền và những hành trình thuận lợi.' },
  { id: 8, name: 'Đèn gốm hoa văn khoét lỗ', maker: 'Xưởng gốm Nhật Quang', category: 'Quà tặng thủ công', technique: 'Chạm khắc', price: 1650000, available: true, x: 1226, y: 755, cropHeight: 187, image: '/media/products/den-gom-hoa-van-khoet-lo.webp', imagePosition: '50% 50%', description: 'Ánh sáng len qua hoa văn khoét tay, tạo nên những khoảng sáng ấm áp. Món quà thủ công dành cho một góc nhà thư thái.' },
];

export const categories = ['Tất cả sản phẩm', 'Bình gốm', 'Ấm chén', 'Bát đĩa', 'Gốm trang trí', 'Gốm nghệ thuật', 'Quà tặng thủ công'];
export const techniques = ['Men lam', 'Vẽ tay', 'Men rạn', 'Đắp nổi', 'Chạm khắc'];
export const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN').format(price) + ' đ';
