# vCraft — Kho tác phẩm Bát Tràng

Giao diện Next.js dựng theo ảnh tham chiếu, có thể chạy local.

## Chạy dự án

Yêu cầu Node.js 20.9 trở lên.

```bash
npm install
npm run dev
```

Mở http://localhost:3000.

```bash
npm run typecheck
npm run build
```

`npm run build` tạo website tĩnh trong `out/`.

## Thử bản đồ làng nghề

Sau khi chạy frontend, chọn **Bản đồ** trên thanh điều hướng để mở [trang bản đồ](http://localhost:3000/ban-do/). Bấm vào một ghim để xem thông tin xưởng ở bên trái bản đồ hoặc bên dưới trên màn hình hẹp. Chọn **Xem hồ sơ** để mở đúng hồ sơ trong danh bạ, **Xem đường đi** để mở tọa độ mẫu trong Google Maps hoặc **Nhắn tin** để soạn và sao chép lời nhắn. Bản đồ dùng Leaflet và cần Internet để tải nền OpenStreetMap. Không cần API key.

Tọa độ của ba ghim nằm trong [dữ liệu mẫu của bản đồ](lib/village-map-data.ts). Hồ sơ lấy từ [danh mục xưởng mẫu](lib/artisan-directory.ts). Khi backend sẵn sàng, lấy thông tin và tọa độ xưởng từ API thay cho dữ liệu mẫu. Nền bản đồ có ghi nguồn OpenStreetMap. [Chính sách dùng nền bản đồ OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/)

## Các trang

- `/`: Trang chủ theo mẫu mới — giới thiệu làng gốm, quy trình, tác phẩm nổi bật, nghệ nhân, bản đồ và báo giá.
- `/san-pham/`: Kho tác phẩm với đầy đủ tìm kiếm, lọc, sắp xếp, yêu thích và chi tiết.
- `/san-pham/?tac-pham=1`: Mở chi tiết tác phẩm từ trang chủ.
- `/cau-chuyen/`: Câu chuyện làng gốm Bát Tràng qua làng nghề, người thợ và sắc men.
- `/trien-lam/`: Triển lãm 3D Dáng đất, sắc men, với 17 hồ sơ hiện vật từ Bát Tràng Museum.
- `/ban-do/`: Bản đồ tương tác với vị trí các xưởng gốm mẫu.

## Triển lãm 3D

Chọn **Triển lãm** trên thanh điều hướng. Cuộn chuột hoặc vuốt dọc trong phòng để đi, kéo chuột hoặc vuốt ngang để đổi góc nhìn. Vùng 3D hỗ trợ WASD khi có tiêu điểm. Chọn khung tranh để nhìn gần hơn trong phòng. Chọn chính khung tranh lần nữa để mở thông tin hiện vật. Hai nút điều hướng cho phép đi lần lượt qua các tác phẩm, kể cả trong chế độ xem ảnh 2D khi thiết bị thiếu WebGL 2.

Dữ liệu hiện vật nằm ở [lib/exhibition.ts](lib/exhibition.ts). Mỗi mục có đường dẫn về hồ sơ Bảo tàng và một bộ ảnh WebP trong `public/media/trien-lam/bat-trang-museum/`. Trình dựng tải trước các bản WebP nhẹ dùng cho khung tranh khi mở triển lãm. Khi xem chi tiết, dùng mũi tên dưới khung tranh để đổi góc chụp.

Cách tính khổ in và chuyển động xem chi tiết được chuyển thể từ [Museum Engine](https://github.com/gecapistrano/museum-engine) theo [giấy phép MIT](app/trien-lam/museum-engine.LICENSE).

Texture sàn và khung tranh được nén WebP từ [Smooth Concrete Floor](https://polyhaven.com/a/smooth_concrete_floor) và [Black Walnut Veneer 02](https://polyhaven.com/a/black_walnut_veneer_02) của Poly Haven, theo [CC0](https://polyhaven.com/license).

## Tính năng

- Giao diện tiếng Việt, responsive cho máy tính và điện thoại.
- Lọc danh mục, xưởng, kỹ thuật, khoảng giá và tình trạng có sẵn.
- Tìm kiếm có hoặc không dấu, sắp xếp giá và tên.
- Dạng lưới / danh sách, cửa sổ chi tiết tác phẩm.
- Lưu yêu thích bằng localStorage. Nút tài khoản mở bộ sưu tập.
- Tạo và tải tệp yêu cầu báo giá, không gửi dữ liệu lên máy chủ.
- GSAP ScrollTrigger cho trang chủ: xuất hiện nội dung khi cuộn, stagger sáu bước chế tác và sản phẩm, thanh tiến trình đọc.
- Tự bỏ animation khi bật `prefers-reduced-motion`; dọn animation khi chuyển trang hoặc đổi breakpoint.

## Cấu trúc

- `app/page.tsx`: trang chủ tại root.
- `app/san-pham/page.tsx`: trang kho tác phẩm.
- `components/home-page.tsx`: các phần của trang chủ và tương tác.
- `components/use-home-motion.ts`: animation GSAP, ScrollTrigger, responsive và cleanup bằng `useGSAP`.
- `components/video-hero.tsx`: video hero tự phát, tắt tiếng, lặp lại; poster dự phòng.
- `lib/hero-media.ts`: video người dùng cung cấp, bản desktop 1080p, mobile 720p và poster từ frame đầu.
- `docs/hero-video-workflow.md`: cách chuẩn bị và tích hợp video vòng lặp local.
- `components/catalog.tsx`: kho tác phẩm và bộ lọc.
- `components/site-header.tsx`, `quote-dialog.tsx`, `modal.tsx`, `ceramic-image.tsx`: thành phần dùng chung.
- `app/globals.css`, `app/home.css`: giao diện và responsive.
- `lib/products.ts`: 8 sản phẩm minh họa và dữ liệu bộ lọc.
- `public/bat-trang-reference.png`: ảnh người dùng cung cấp; các vùng ảnh sản phẩm và minh họa được hiển thị bằng CSS background-position. Thay `CeramicImage` trong `components/ceramic-image.tsx` khi có ảnh sản phẩm riêng.

Giá, tên xưởng và nội dung là dữ liệu minh họa theo ảnh tham chiếu. Chưa kết nối cơ sở dữ liệu, đăng nhập hay dịch vụ gửi yêu cầu báo giá. Font Google Fonts có font hệ thống dự phòng khi không có mạng.

`public/home-reference.png` là mẫu trang chủ do người dùng cung cấp. Các vùng ảnh được hiển thị bằng CSS; nội dung và nút là HTML tương tác. Mã truy xuất là minh họa, chưa nối nhật ký của xưởng.

Banner dùng video vòng lặp do người dùng cung cấp, chạy độc lập với thao tác cuộn. GSAP ScrollTrigger vẫn phục vụ các hiệu ứng xuất hiện nội dung ở những phần bên dưới.
