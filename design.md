# Hướng dẫn thiết kế vCraft

Trang chủ tại `/` là mẫu chuẩn cho giao diện vCraft. Khi thêm hoặc sửa màn hình, mở trang chủ để đối chiếu bố cục, kiểu chữ, màu và cách dùng hình. Áp dụng các nguyên tắc dưới đây theo nội dung của từng trang và ưu tiên dùng lại thành phần, biến CSS và tài nguyên sẵn có.

## Bản sắc Bát Tràng

- Trình bày nội dung theo phong cách biên tập, như một phòng trưng bày gốm. Mỗi khối có một chủ đề rõ, một tiêu đề dễ đọc và một hình ảnh chính. Dùng khoảng trắng để phân tách các khối.
- Kết hợp nền trắng, chữ xanh men lam đậm và ảnh nghề gốm tông ấm. Giữ màu đất, màu men và ánh sáng xưởng tự nhiên.
- Dùng nét vẽ men lam để gợi địa điểm hoặc kỹ thuật, như minh họa lò nung cạnh phần di sản. Đặt họa tiết ở mép hoặc trong khoảng trống, giữ vùng chữ và vùng thao tác thoáng.
- Dành viền nét cọ, mép giấy và ảnh vòm cho ảnh kể chuyện. Dùng khung chữ nhật bo nhẹ cho ảnh lặp trong danh sách. Tránh phủ họa tiết lên thẻ, nền bộ lọc hay nút.

## Màu và kiểu chữ

Các giá trị dưới đây có trong CSS hiện tại. Dùng biến và lớp có sẵn để giữ đồng bộ giữa các trang.

| Vai trò | Giá trị | Cách dùng |
| --- | --- | --- |
| Trắng | `var(--page-bg)` · `#fff` | Nền trang, vùng nội dung và các bề mặt sáng. |
| Xanh men lam | `var(--home-ink)` · `#12364f` | Tiêu đề, liên kết, biểu tượng và chữ thương hiệu trên nền sáng. |
| Xanh đậm | `var(--navy)` · `#193e56`, `var(--navy-dark)` · `#102d42` | Màu nhấn đậm. Dùng `.home-button.primary` cho nút chính. |
| Nền điều hướng | `#003247` | Nền xanh đậm với vân rạn nhẹ. Dùng lại `SiteHeader`. |
| Kem trên nền đậm | `#f5e8c7` | Logo và biểu tượng trên thanh điều hướng. Dùng `.home-button.cream` cho nút trên dải xanh. |
| Vàng điều hướng | `#f6c264` | Mục đang chọn, đi cùng nét cọ vàng. |
| Nền thẻ và đường viền | `var(--page-bg)`, `#ece6dc` | Thẻ tác phẩm nền trắng, viền mảnh và bóng đổ rất nhẹ. |

- Dùng **Cormorant Garamond** cho tiêu đề hero, H1–H5 (tiêu đề lớn, chữ mang tính nghệ thuật) và trích dẫn. Dùng **Inter** cho H6, nội dung, tên sản phẩm trên thẻ danh mục và thành phần tương tác. Hai font được lưu trong `public/fonts/` và có bộ ký tự tiếng Việt.
- Dùng các kiểu `--type-*` trong `app/typography.css` theo vai trò của chữ. Cỡ chữ tự thay đổi theo chiều rộng màn hình, từ 42–76 px cho hero dùng chung, 32–56 px cho H1, 28–44 px cho H2, 24–32 px cho H3, 22–28 px cho H4 và 18–22 px cho H5. H6 và chữ nội dung dùng các cỡ desktop/mobile lần lượt là 18/16 px và 16/15 px tại mốc 820 px.
- Dùng `.hero-title` cho tiêu đề hero và `.home-eyebrow` cho nhãn dẫn như “DI SẢN LÀNG NGHỀ”. Chọn kiểu nút theo vai trò chính, phụ hoặc nút chữ. Dùng `formatPrice` trong `lib/products.ts` để hiển thị giá như **3.200.000 đ**.

## Bố cục theo trang chủ

- **Điều hướng.** Dùng `SiteHeader` và `BrandIdentity`. Giữ thanh điều hướng cố định ở mép trên. Đánh dấu khối nền tối bằng `data-topbar-tone="dark"` để thanh chuyển sang chữ sáng khi cuộn qua khối đó. Trên desktop, logo và chữ Bát Tràng ở trái, điều hướng ở giữa, các thao tác ở phải. Trên mobile dùng menu của header.
- **Hero.** Đặt bình men lam ở giữa, bao quanh bằng đất sét, bàn xoay, lò nung và mảnh gốm trên nền sáng. Căn giữa nhãn làng gốm và tiêu đề bên dưới cụm hình. Trên mobile, dàn các vật thể theo chiều dọc để thấy bình và lò nung rõ ràng. Khi cuộn khỏi hero, giữ hero tại chỗ trong lúc phần di sản và mép giấy trượt lên phủ dần.
- **Di sản.** Dùng ảnh không gian trưng bày phủ toàn màn hình. Đặt tiêu đề serif, đoạn giới thiệu và liên kết ở phía dưới trên lớp chuyển sắc tối. Khi cuộn tiếp, giữ cảnh di sản tại chỗ để phần quy trình trượt lên phủ dần.
- **Nghệ nhân.** Dùng một khung rộng với ảnh xưởng gốm, tiêu đề serif và nút mở danh sách nghệ nhân. Trên mobile đặt ảnh lên trước nội dung.
- **Quy trình.** Dùng sáu thẻ có ảnh cận cảnh, số bước và nút mở chi tiết. Giữ vùng thẻ tại chỗ khi cuộn để từng thẻ trượt vào từ ngoài mép màn hình, luân phiên trái và phải, rồi xếp chồng ở giữa. Trên mobile đưa ảnh lên trên nội dung. Khi giảm chuyển động hoặc màn hình quá thấp, trình bày các thẻ theo thứ tự dọc.
- **Bộ sưu tập.** Dùng dải cuộn ngang, mỗi khung giới thiệu một tác phẩm với ảnh lớn và để lộ mép khung kế tiếp. Đặt ảnh lên trên ở màn hình hẹp. Cho phép mở chi tiết bằng ảnh hoặc nút, và có mũi tên để chuyển khung.
- **Bản đồ và nguồn gốc.** Dùng hai khung bo góc với ảnh lớn phía trên và nút hành động ở dưới. Đặt cạnh nhau trên màn hình rộng và xếp dọc khi hẹp. Ghi rõ khi mã QR là minh họa.
- **Báo giá và chân trang.** Khối báo giá cùng bề rộng với các thẻ phía trên, bo góc trên nền kem, tiêu đề serif xanh men lam và nút xanh dạng viên thuốc. Đặt hình gốm men lam bên phải; trên mobile đưa hình lên trên nội dung. Dùng chung hiệu ứng hiện dần khi cuộn của trang chủ. Chân trang dùng nền trắng, dùng cùng logo với màu xanh men lam và nhóm liên kết theo mục đích.

## Thành phần và tương tác

- Dùng `.home-container` để căn mép nội dung. Trang chủ dùng bề rộng khoảng 89–90% và tối đa 1360 px. Dùng khoảng cách theo các khối lân cận và để nội dung dài tự xuống dòng.
- Lấy 820 px làm mốc tham chiếu khi chuyển điều hướng và hero sang bố cục mobile. Nhiều khối nội dung trang chủ đổi cách xếp tại 640 px. Chọn mốc theo nội dung thực tế và kiểm tra cả chiều rộng 320–390 px.
- Dùng `.home-button.primary` cho hành động chính và `.home-text-link` với mũi tên Lucide cho liên kết khám phá hoặc xem thêm. Ưu tiên nhãn có đích đến rõ, như “Khám phá nghệ nhân”. Dùng biểu tượng nét mảnh cùng bộ Lucide.
- Với màn hình danh sách, đưa ảnh lên trước và giới hạn thông tin trên thẻ. Giữ chi tiết dài trong hồ sơ, trang tác phẩm hoặc hộp thoại. Trên trang Nghệ nhân, ảnh hồ sơ dùng tỷ lệ ngang 3:2, các chấm chỉ vị trí ảnh và mũi tên chuyển ảnh tách khỏi thao tác mở hồ sơ.
- Với bộ lọc nhỏ, dùng menu xổ ngay dưới hàng lọc. Giữ thao tác chọn nhiều nếu dữ liệu yêu cầu. Menu đóng bằng Escape hoặc khi bấm ra ngoài. Nút kính lúp trên thanh điều hướng luôn hiển thị ở mọi trang để mở khung tìm kiếm toàn trang (hiệu ứng kính mờ Liquid Glass neo lệch ngay dưới nút tìm kiếm, bung ra từ nút này và không làm mờ thanh điều hướng); ngoài ra `/san-pham/`, `/nghe-nhan/` và `/ban-do/` có thêm thanh tìm kiếm cục bộ đúng phạm vi trang (sản phẩm, nghệ nhân, hoặc xưởng trên đầu bản đồ). Giữ thanh công cụ gọn, không lặp số đếm hồ sơ.
- Dùng liên kết cho điều hướng, nút cho thao tác tại chỗ, nhãn tiếng Việt cho nút chỉ có biểu tượng và tiêu điểm bàn phím rõ ràng. Ảnh mang thông tin cần mô tả ngắn. Họa tiết trang trí dùng mô tả rỗng hoặc ẩn khỏi trình đọc màn hình.
- Ảnh gốm trong hero lơ lửng nhẹ và dịch chuyển theo chuột trên thiết bị có con trỏ chính xác. Khi rê chuột lên một vật thể, phóng nhẹ và giữ vật thể đứng yên cho đến khi chuột rời đi. Giữ bố cục tĩnh khi bật `prefers-reduced-motion`. Tái sử dụng `useHomeMotion` khi chỉnh hiệu ứng cuộn của trang chủ.

## Tệp tham chiếu trong dự án

| Cần tra cứu | Tệp |
| --- | --- |
| Thứ tự các khối và mẫu kết hợp nội dung, ảnh, nút | [components/home-page.tsx](components/home-page.tsx) |
| Biến màu, font, thanh điều hướng và kiểu dùng chung | [app/globals.css](app/globals.css), [app/home.css](app/home.css) |
| Logo, nét cọ và điều hướng responsive | [components/site-header.tsx](components/site-header.tsx), [components/brand-identity.tsx](components/brand-identity.tsx) |
| Lớp ảnh hero, thẻ quy trình và hiệu ứng cuộn | [components/pottery-hero.tsx](components/pottery-hero.tsx), [app/pottery-hero.css](app/pottery-hero.css), [app/home-process.css](app/home-process.css), [components/use-home-motion.ts](components/use-home-motion.ts) |
| Tài nguyên ảnh đang dùng | [public/media](public/media), [ảnh nguồn trang chủ](public/home-reference.png), [ảnh nguồn tác phẩm](public/bat-trang-reference.png) |
| Ví dụ áp dụng cho trang danh sách | [app/nghe-nhan/page.tsx](app/nghe-nhan/page.tsx), [components/artisan-directory.tsx](components/artisan-directory.tsx) |

## Đối chiếu trước khi bàn giao

- So với trang chủ ở kích thước desktop và mobile. Kiểm tra tiêu đề tiếng Việt, khoảng trắng, điểm cắt ảnh và độ tương phản của chữ trên nền hình.
- Ưu tiên dùng lại biến CSS, lớp và thành phần trong bảng trên. Với kiểu riêng của một trang, đặt CSS trong phạm vi trang đó để tránh làm lệch giao diện dùng chung.
- Xem lại các thao tác vừa chỉnh bằng chuột, bàn phím và ở màn hình hẹp. Kiểm tra trạng thái liên quan như menu mở, bộ lọc đang chọn hoặc danh sách rỗng.
