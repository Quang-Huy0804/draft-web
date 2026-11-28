# Không gian nghệ nhân

## Phạm vi tinh gọn hiện tại

Trang chủ hiện dùng nền trắng, điểm nhấn nâu đất/xanh men lam/xanh ngọc. Phần đầu là ba thẻ chuyển tiếp theo chủ đề lịch sử gia đình, ảnh xưởng, chứng nhận chất lượng; có trước/sau, chấm chọn và tạm dừng. Tự chuyển sau 6,5 giây, dừng khi rê chuột/focus hoặc khi hệ thống yêu cầu giảm chuyển động. Ảnh lấy từ tài nguyên nghề gốm của dự án; không dùng ảnh chứng nhận giả. Các nút dẫn tới phần tương ứng trong Hồ sơ xưởng. Hai khu công việc tên “Báo giá sỉ”, “Sản phẩm”, không còn số thứ tự hoặc nền kem chung. Tin Ban quản lý có khung bo góc riêng; footer có ảnh nền làng gốm.

Sidebar chỉ còn bốn mục: Trang chủ, Hồ sơ xưởng, Sản phẩm, Báo giá sỉ. Trang chủ có giới thiệu xưởng từ dữ liệu và ba lối vào nghiệp vụ bắt buộc: hồ sơ/câu chuyện nghề; sản phẩm/lô/nhật ký/QR; phản hồi yêu cầu báo giá. Hồ sơ cá nhân vẫn nằm dưới avatar.

Trò chuyện được mở từ nút “Trao đổi với khách” trong chi tiết báo giá; sidebar đánh dấu Báo giá sỉ khi vào Trò chuyện. Doanh số và Đánh giá tạm ẩn khỏi sidebar, trang chủ, footer và tìm kiếm. Các route, component và dữ liệu cũ vẫn được giữ để mở lại khi cần. Không xóa dữ liệu trình duyệt, không thay layout khách hàng/Admin. Các ghi chú về menu bảy mục ở các đợt trước bên dưới là lịch sử.

## Tích hợp Ban quản lý ngày 27/11/2026

Luồng xác minh đã kết nối demo với `/admin/`: nghệ nhân đọc lý do bổ sung trong Hồ sơ xưởng/Hồ sơ cá nhân, lưu thay đổi rồi gửi lại cùng tài khoản. Chỉ tài khoản nghệ nhân demo đã duyệt được chào giá/cập nhật tiến độ; yêu cầu được lọc theo xưởng đăng nhập. Trang chủ xưởng đọc tin đã đăng của Ban quản lý. Xem [hướng dẫn Admin](admin-workspace.md) để lấy tài khoản demo, kịch bản ba vai trò và giới hạn bảo mật/lưu trữ. Các ghi chú không có phân quyền hoặc chưa gửi tới Admin ở các đợt cũ bên dưới là lịch sử trước tích hợp này.

## Bản nghiệp vụ sidebar ngày 27/11/2026

Yêu cầu mới thay thế bố cục menu ngang ở các mục đối chiếu ZIP bên dưới. `/xuong/` dùng sidebar 240px, màu nâu–kem–trắng trong CSS Modules riêng. Logo, font local và bộ icon vẫn dùng chung; không sửa layout/header khách hàng. Không thêm thư viện hay backend.

### Mở thử

- `/xuong/ho-so-xuong/`: hồ sơ công khai, câu chuyện nghề, nhiều ảnh/ảnh bìa, chứng nhận chất lượng (riêng giấy phép kinh doanh).
- `/xuong/ho-so/`: hồ sơ cá nhân và giấy phép cũ, không đưa lên trang công khai.
- `/xuong/san-pham/`: thêm/sửa sản phẩm với nhiều ảnh, tổng tồn theo lô, ẩn/hiện và khôi phục như trước. Tab Lô hàng & nhật ký mở nhật ký của đúng lô và QR.
- `/xuong/san-pham/nhat-ky/?lo=lot-1`: thêm/sửa mốc có ngày, công đoạn, mô tả và ảnh; xem theo thứ tự thời gian.
- `/xuong/bao-gia-si/`: yêu cầu gửi tới xưởng mẫu; chào đơn giá và hạn hoàn thành, theo dõi lịch sử và trạng thái. Nghệ nhân không thể tự chấp nhận chào giá.
- `/xuong-cong-khai/?xuong=gom-an-nhien`: xem hồ sơ đã lưu, có top bar khách hàng.
- `/truy-xuat/?lo=lot-1`: trang công khai theo mã lô ổn định; có câu chuyện và timeline/ảnh, kể cả khi ẩn bán sản phẩm. Không hiển thị thông tin cá nhân hay ảnh giấy phép.

Chạy `cd frontend` rồi `npm run dev -- --port 3001`. Khoá dữ liệu `bat-trang-catalog-v1` được mở rộng không xoá dữ liệu cũ; các mẫu mới tập trung trong `lib/artisan/operations.ts`. Dữ liệu Trò chuyện vẫn dùng IndexedDB cũ.

### QR và API cần bổ sung

URL QR được chốt khi phát hành lần đầu, lưu `qrUrl` vào lô và dùng lại. Thiết lập `NEXT_PUBLIC_SITE_URL` thành origin hosting công khai trước khi build nếu muốn origin cố định; không thiết lập thì dùng origin trình duyệt. Không hard-code localhost. Các tem snapshot cũ vẫn có route cũ để đọc, các tem mới dùng `/truy-xuat/`.

Đây là frontend demo cho một xưởng hiện hành, chưa có xác thực hoặc đồng bộ đa người dùng. Backend của nhóm cần cung cấp hồ sơ, upload/tối ưu ảnh, API truy xuất công khai theo ID, phân quyền theo workshopId và chào giá/chấp nhận/giao hàng có kiểm tra trạng thái và chống gửi lặp. Browser storage giữ nội dung trên cùng trình duyệt; thiết bị khác không tự có dữ liệu lô vừa nhập. Không dùng thông báo demo làm bằng chứng gửi trực tuyến.

Mẫu `RFQ-001` chờ xưởng chào giá. `RFQ-002` đã được khách chọn để thử Bắt đầu sản xuất → Xác nhận đã giao. Không có nút giả vai khách để tự duyệt. Lượt xem/doanh số và đánh giá là dữ liệu minh hoạ, không phải giao dịch thật.

### Kiểm tra đợt nghiệp vụ

- TypeScript và production build thành công; repo không có lệnh lint cấu hình.
- Đã thử sửa câu chuyện, thêm ảnh xưởng và tải lại: dữ liệu còn; thêm nhật ký có ảnh và tải lại cũng còn.
- Đã mở URL trong QR và xác nhận đúng lô, câu chuyện cập nhật, mốc và ảnh; sửa lỗi hydration trên trang công khai và kiểm tra lại không còn lỗi.
- Đã thử gửi RFQ-001 thành Chờ khách chọn; RFQ-002 qua sản xuất đến Đã giao. Chào giá đã gửi không có quyền tự chấp nhận.
- Đã thử báo cáo theo tháng, lưu phản hồi đánh giá, mở Trò chuyện, đánh dấu Sản phẩm khi ở trang nhật ký con.
- Đã xem sidebar desktop và thử viewport 390px: menu mobile hoạt động, hồ sơ không tràn ngang. Các trang khách hàng giữ nguyên mã nguồn/header.
- Chưa kiểm tra máy in/camera điện thoại thật, quota storage hay API chưa tồn tại.

Chuyển từ giao diện HTML/CSS/JavaScript trong `Bat-Trang-Bao-Cao-Tien-Do-24-11-2026.zip` sang React, TypeScript và Next.js App Router. Không chạy lại script DOM hoặc nhúng iframe của bản cũ.

## Chạy và truy cập

Trong `frontend`, chạy `npm run dev`, mở `http://localhost:3000/xuong/`.

| Đường dẫn | Nội dung |
| --- | --- |
| `/xuong/` | Trang chủ nghệ nhân |
| `/xuong/san-pham/` | CRUD sản phẩm, ẩn/hiện, lô, tồn kho, QR, nhật ký và khôi phục |
| `/xuong/ho-so/` | Thông tin cá nhân, kinh doanh, ảnh đại diện, giấy phép |
| `/xuong/tro-chuyen/` | Liên hệ khách hàng/admin/nhóm, bản nháp riêng, tin nhắn, tệp, biểu cảm |
| `/xuong/doanh-so/` | Báo cáo demo theo ngày/tháng, lọc trạng thái, chọn nhiều ngày, chi tiết đơn |
| `/xuong/danh-gia/` | Trạng thái chưa có dữ liệu, tương ứng phần chưa hoàn thiện trong bản gốc |
| `/xuong/cua-hang/` | Xem trước sản phẩm đang hiển thị trên thiết bị |
| `/xuong/tra-cuu-lo/#...` | Thông tin snapshot minh họa từ QR |

## Tách biệt và nhận diện

- Layout và provider chỉ áp dụng dưới `/xuong/`. Các trang, header và dữ liệu khách hàng không sửa đổi.
- CSS Modules riêng; dùng lại `BrandIdentity`, font local, biến màu và định dạng giá của khách hàng. Thanh điều hướng ngang theo ZIP, chuyển thành menu mobile ở 820px.
- Trang chủ giữ bốn khối gốc theo thứ tự: Trò chuyện (chữ phủ ảnh bên trái), Sản phẩm (ảnh toàn chiều rộng), Doanh số (chữ phủ ảnh), Đánh giá (ảnh trái, chữ phải). Không thêm dashboard hoặc sidebar.
- Hồ sơ có tiêu đề giữa, dải ảnh đại diện và tên xưởng, hai cột cá nhân/kinh doanh; vùng giấy phép nằm trong cột kinh doanh. Hộp thư dùng hai vùng danh sách liên hệ và cuộc trò chuyện như bản gốc.
- Màu nhấn đất nung của ZIP được đổi sang xanh men lam; giữ nền trắng, ảnh nghề gốm ấm, font Cormorant Garamond/Inter và nét cọ vàng trên menu giống khách hàng. Không nhập CSS toàn cục từ ZIP.
- Tìm kiếm trên header chỉ tìm nội dung khu vực nghệ nhân, gồm sản phẩm và liên hệ. Liên kết `?q=` lọc kho sản phẩm; `?contact=` mở đúng cuộc trò chuyện, kể cả khi đang ở cùng trang.
- Ảnh gốc nằm trong `public/media/artisan/`. Thư viện QR gốc được chuyển thành ES module, giữ thông báo MIT trong `lib/artisan/qrcode.js`.

## Lưu trữ và giới hạn

- Sản phẩm/hồ sơ dùng lại các khóa `bat-trang-catalog-v1`, `bat-trang-profile-v1`; chuyển đường dẫn ảnh `images/` cũ sang đường dẫn mới. Cần cùng origin để đọc dữ liệu cũ; dữ liệu ở `file://` hay domain khác không tự chuyển sang localhost.
- Trò chuyện dùng lại IndexedDB `bat-trang-chat`, store `messages`, gồm File đính kèm. Không có gửi tin nhắn thực, thông báo thời gian thực hay đồng bộ nhiều người dùng.
- Không có đăng nhập/phân quyền. Đường dẫn `/xuong/` chưa được bảo vệ; cần backend kiểm tra role và quyền sở hữu khi tích hợp. Không nhập thông tin nhạy cảm thật vào demo.
- Nút tự duyệt giấy phép của bản HTML được thay bằng yêu cầu chờ duyệt demo; không cấp quyền xác nhận cho nghệ nhân. Trạng thái này chưa gửi đến admin.
- Báo cáo dùng đơn mẫu cố định, độc lập với CRUD sản phẩm, chỉ cộng doanh thu đơn hoàn tất. Không phải số liệu kinh doanh thực.
- QR chứa snapshot từ URL, không phải nguồn dữ liệu đã xác thực. Điện thoại cần truy cập được origin của URL (hosting hoặc IP LAN).
- Sản phẩm có giao dịch hoặc QR đang dùng không thể xóa. Ẩn sản phẩm để giữ lịch sử. Sản phẩm xóa khác có thể khôi phục từ nhật ký nếu không trùng mã sản phẩm/lô.
- Giới hạn ảnh 2 MB/ảnh, tin nhắn 5 tệp và 5 MB/tệp. Khi lưu thất bại, không hiển thị thành công hoặc xóa biểu mẫu/bản nháp.

## Kiểm tra thủ công

1. Mở `/` và `/san-pham/`, xác nhận giao diện khách hàng giữ nguyên.
2. Mở `/xuong/`, đi qua các liên kết; kiểm tra menu mobile ở 390px.
3. Thêm/sửa/ẩn sản phẩm; tạo lô, thử giảm kho xuống âm; xác nhận bị từ chối.
4. Xóa một sản phẩm chưa dùng QR và khôi phục từ nhật ký. Tải QR rồi thử xóa sản phẩm gắn QR, xác nhận bị chặn.
5. Tải lại trang để kiểm tra lưu sản phẩm, hồ sơ và tin nhắn/tệp. Thử đổi cuộc trò chuyện, kiểm tra bản nháp vẫn còn.
6. Chọn ngày đơn/khoảng/nhiều ngày, đổi lọc trạng thái, xem chi tiết và so doanh thu hoàn tất.
7. Kiểm tra các dialog bằng Tab/Escape, thao tác bàn phím, trạng thái rỗng và ảnh lỗi.

## Kết quả kiểm tra tích hợp

- `npm run typecheck`: thành công.
- `npm run build`: thành công, xuất tĩnh tất cả trang khách hàng và 8 trang `/xuong/`.
- Trình duyệt: tìm kiếm `binh sen`, chặn điều chỉnh kho âm, tạo/tải QR, chặn xóa sản phẩm có QR, tạo lô và đọc lại sau reload, xóa/khôi phục sản phẩm từ nhật ký.
- Báo cáo theo tháng lọc đơn đã hủy có doanh thu 0 đồng.
- Bản nháp riêng theo liên hệ; tin nhắn demo vẫn có sau reload qua IndexedDB.
- Kiểm tra desktop 1440px, mobile 390px và 320px; không tràn ngang toàn trang trong các màn hình đã kiểm tra. Menu mobile mở và chuyển trang được.
- Trang chủ khách hàng tải được; không có lỗi console trong phiên kiểm tra. Không sửa tệp mã nguồn khách hàng.
- Chưa kiểm tra trực tiếp việc quét QR bằng camera điện thoại, in trên máy in thật hoặc các trường hợp hết dung lượng bộ nhớ.

## Đợt đối chiếu bố cục ZIP ngày 26/11/2026

- Đã cập nhật nhánh làm việc bằng fast-forward từ `origin/main` tại `e07a473` trước khi chỉnh sửa.
- Đã đối chiếu các stylesheet và trang HTML gốc trong ZIP, khôi phục bố cục thay cho dashboard của bản tích hợp trước.
- TypeScript kiểm tra thành công. Trình duyệt xác nhận tìm kiếm không dấu và liên kết mở đúng sản phẩm/liên hệ; dữ liệu lưu cũ vẫn đọc được.
- Đã xem trang chủ/hồ sơ/hộp thư trên desktop 1440px, kiểm tra menu mobile và chiều rộng 390px/320px không tràn ngang toàn trang.
- Hoàn thiện đối chiếu chi tiết: bảng sản phẩm có nút Sửa và nút `⋯` mở các thao tác ẩn/hiện/xóa theo bản gốc; giữ bước xác nhận xóa và chặn xóa sản phẩm đang dùng QR/giao dịch.
- Doanh số có ba ô thống kê kèm biểu tượng, tab Theo ngày/Theo tháng cạnh tiêu đề báo cáo; giữ bộ lọc trạng thái, chọn ngày và chi tiết đơn.
- Hộp thư khôi phục nút gửi ảnh riêng cùng đính kèm tệp, biểu cảm và nút Gửi. Bản nháp và IndexedDB vẫn dùng cùng cơ chế lưu.
- Production build và TypeScript thành công sau các thay đổi. Trình duyệt xác nhận menu `⋯` hoạt động, chặn xóa sản phẩm có QR, đơn hủy có doanh thu 0, các nút soạn tin hoạt động và không tràn ngang ở 320px.
