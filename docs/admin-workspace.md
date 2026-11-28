# Ban quản lý làng nghề — bản demo Admin

## Chế độ xem trước hiện tại

Theo yêu cầu mới, mở trực tiếp `http://localhost:3001/admin/`, không cần tài khoản hoặc mật khẩu. Cả bốn mục sidebar và các thao tác dữ liệu mẫu vẫn dùng được; không tạo phiên đăng nhập tự động. Đây là bản giao diện demo. Khi tích hợp xác thực/API, đặt `NEXT_PUBLIC_ADMIN_PREVIEW=false` và khởi động/build lại để bật lại luồng kiểm tra phiên bên dưới. Chưa dùng chế độ này cho dữ liệu thật.

## Chạy và đăng nhập

Trong thư mục `frontend`:

```sh
npm run dev -- --port 3001
```

Mở `http://localhost:3001/dang-nhap/`. Các tài khoản cố định dưới đây là dữ liệu hư cấu, dùng chung mật khẩu công khai **Demo2026!**. Không dùng mật khẩu thật.

| Email demo | Vai trò / mục đích |
| --- | --- |
| admin@vcraft.demo | Ban quản lý; đăng nhập xong vào `/admin/` |
| nghenhan@vcraft.demo | Xưởng An Nhiên; hồ sơ ban đầu chờ duyệt |
| giahung@vcraft.demo | Xưởng Gia Hưng; đã duyệt, thử nhận yêu cầu mua sỉ |
| phucloc@vcraft.demo | Xưởng Phúc Lộc; đã duyệt, thử nhận yêu cầu mua sỉ |
| khach@vcraft.demo | Khách tạo yêu cầu và chọn báo giá tại `/yeu-cau-mua-si/` |

Phiên đăng nhập nằm trong **sessionStorage của từng tab**; có thể mở các tab và đăng nhập từng vai trò để đối chiếu. Bản ghi phiên chỉ chứa ID/tên/vai trò/xưởng, không chứa mật khẩu. Các email ngoài danh sách demo vẫn theo giao diện đăng nhập thử nghiệm cũ, chưa xác thực thật. Không có nút tự chuyển sang quyền Admin.

## Các màn hình

| URL | Chức năng |
| --- | --- |
| `/admin/` | Số hồ sơ chờ duyệt, tin nháp, yêu cầu chưa điều phối; liên kết tới danh sách đã lọc |
| `/admin/ho-so/` | Tìm, lọc, phân trang hồ sơ; ưu tiên chờ duyệt |
| `/admin/ho-so/?id=gom-an-nhien` | Xem ảnh/tài liệu, yêu cầu bổ sung, từ chối hoặc kích hoạt đúng tài khoản chờ duyệt |
| `/admin/tin-tuc/` | Danh sách tin theo tiêu đề, chủ đề, trạng thái |
| `/admin/tin-tuc/?id=new` | Soạn, lưu nháp, xem trước và đăng; bài đã lưu có URL theo ID để tải lại |
| `/admin/yeu-cau-mua-si/` | Yêu cầu gốc của khách, số xưởng nhận và tiến độ |
| `/admin/yeu-cau-mua-si/?id=RFQ-5000` | Chọn hộ đã duyệt, chuyển yêu cầu không trùng và theo dõi chào giá |
| `/tin-tuc/` | Trang đọc tin có header khách hàng; chỉ hiện bài đã đăng |
| `/tin-tuc/?tin=lich-dien-mau` | Chi tiết tin công khai; bài nháp/đã gỡ không hiện nội dung |
| `/yeu-cau-mua-si/` | Khách tạo yêu cầu dùng chung và chấp nhận chào giá của xưởng |
| `/xuong/ho-so-xuong/` | Nghệ nhân đọc lý do bổ sung, sửa/lưu hồ sơ rồi gửi lại |
| `/xuong/bao-gia-si/` | Hộ đã duyệt nhận yêu cầu thuộc xưởng mình và gửi giá/thời hạn |

Chi tiết dùng query theo quy ước các trang tĩnh hiện tại; hỗ trợ URL trực tiếp và tải lại. Không tạo app hoặc backend mới.

## Cấu trúc và tích hợp

- `app/admin/`: layout và bốn trang Admin, có kiểm tra phiên trước khi render nội dung nghiệp vụ.
- `components/admin/`: shell/sidebar, hồ sơ, tin tức, điều phối và CSS Modules riêng. Không thêm menu quản lý sản phẩm/doanh thu vào Admin.
- `lib/community/model.ts`, `service.ts`: model, dữ liệu mẫu và quy tắc nghiệp vụ; `components/community/use-community.ts` đọc/lưu và đồng bộ sự kiện giữa các trang.
- Tái sử dụng `BrandIdentity`, font local Cormorant Garamond/Inter, Lucide, CSS biểu mẫu/bảng của xưởng, `WorkshopDialog`, `ImagePicker`, tìm kiếm không dấu và định dạng giá/ngày đang có. Nâu–kem–trắng được giới hạn trong khu vực quản lý.
- Giữ header khách hàng và sidebar xưởng. Chỉ thêm liên kết tin cộng đồng ở chân trang khách hàng, điểm đọc tin ở trang chủ xưởng, khối xác minh trong hồ sơ, đăng nhập demo và liên kết từ khung báo giá tới yêu cầu dùng chung. Khung tải TXT báo giá cũ vẫn hoạt động.
- Yêu cầu gốc nằm trong `communityRequests` của catalog hiện có; từng lần gửi tới xưởng dùng `sourceId` tham chiếu về cùng yêu cầu đó. Những yêu cầu mẫu đã có trước vẫn được nhận diện, không phải chờ Admin gửi lại.
- Quyết định hồ sơ kiểm tra revision đã xem lúc mở hộp xác nhận, trạng thái hiện tại và vai trò; hồ sơ gửi lại tái sử dụng account ID. Duyệt không sinh tài khoản trùng. Chỉ hộ đã duyệt được chào giá/cập nhật đơn. Admin không được chào giá hoặc chọn thay khách.

## Kịch bản demo

1. Đăng nhập Admin và nghệ nhân An Nhiên trong hai tab cùng origin. Admin mở hồ sơ → yêu cầu bổ sung, nhập lý do. Nghệ nhân mở Hồ sơ xưởng → đọc lý do → sửa và lưu thông tin/ảnh → gửi lại. Admin tải lại hồ sơ → duyệt; kiểm tra số chờ duyệt giảm và trạng thái nghệ nhân đổi. Có thể mở Admin cùng hồ sơ ở hai tab để thử quyết định cũ bị chặn.
2. Soạn tin → lưu nháp → mở URL công khai theo ID, xác nhận chưa hiện. Xem trước → đăng → đọc tại `/tin-tuc/` và trang chủ xưởng → gỡ có xác nhận → kiểm tra danh sách và URL chi tiết đều không hiện bài.
3. Mở RFQ-5000 → chọn Gia Hưng và Phúc Lộc → chuyển → tải lại. Đăng nhập hai hộ để xem đúng hộp nhận của mình. Gia Hưng gửi đơn giá/thời hạn → Admin thấy tiến độ cập nhật. Khách dùng `/yeu-cau-mua-si/` chọn báo giá → hộ được chọn cập nhật sản xuất/giao hàng. Demo chọn một xưởng cho toàn yêu cầu; chưa chia số lượng giữa nhiều xưởng.
4. Khách tạo yêu cầu mới trong `/yeu-cau-mua-si/`; Admin thấy cùng mã và chuyển thêm tới các hộ. Khách/nghệ nhân nhập trực tiếp `/admin/` phải thấy màn hình không có quyền.

Các thao tác demo được giữ sau tải lại trong cùng trình duyệt/origin. Dữ liệu kiểm tra trong trình duyệt của trợ lý có thể khác profile Chrome của người dùng; khi mới mở thường thấy dữ liệu khởi tạo.

## Kiểm tra đã thực hiện

- `node scripts/test-community.cjs`: thành công. Kiểm tra sai vai trò, lý do bắt buộc, revision cũ, gửi lại không trùng account, đăng/gỡ tin, chuyển hai hộ không lặp, tạo yêu cầu dùng chung, chỉ khách chọn báo giá, chỉ chọn một xưởng, ngày không hợp lệ và lỗi lưu trữ không ghi dữ liệu.
- `npm run typecheck` và `npm run build`: thành công trong đợt triển khai; repo không có script lint.
- Trình duyệt desktop: đã thử khách vãng lai, Admin, khách và nghệ nhân truy cập `/admin/`; yêu cầu bổ sung → nghệ nhân gửi lại → Admin duyệt; nháp → xem trước → đăng → gỡ và URL công khai; RFQ-5000 chuyển hai hộ, tải lại, kiểm tra từng hộ nhận, Gia Hưng gửi giá và Admin đọc tiến độ.
- Đã kiểm tra sidebar và header của hai giao diện cũ vẫn riêng biệt. Bảng rỗng sau khi hết hồ sơ chờ duyệt hiển thị đúng.
- CSS có breakpoint 820px, drawer mở/đóng, bảng cuộn trong khung, form một cột và ảnh giới hạn chiều rộng. **Chưa xác nhận responsive bằng trình duyệt ở 320/390px:** công cụ viewport vẫn báo 1280px, sau đó điều khiển Chrome bị dừng vì không xác định chắc chắn URL. Cần kiểm tra lại trên điện thoại/DevTools, đặc biệt drawer, bảng dài, form tin và xem ảnh.

## Dữ liệu demo và việc cần backend

Backend hiện chỉ có `.gitkeep`; **không có API thật** cho các luồng Admin này. `vcraft-community-v1` giữ hồ sơ/tin; `bat-trang-catalog-v1` giữ catalog và yêu cầu/chào giá; `vcraft-demo-session-v1` trong sessionStorage giữ phiên demo. Không thay khóa dữ liệu cũ hoặc xóa dữ liệu của nhóm. Ảnh upload dùng cơ chế ảnh data URL hiện có, có giới hạn dung lượng và có thể gặp quota trình duyệt.

Kiểm tra vai trò trong trang/service chỉ phục vụ demo trên frontend tĩnh, **không phải bảo mật server**. Người có quyền sửa dữ liệu trình duyệt có thể can thiệp; backend phải kiểm tra quyền cả đọc lẫn ghi, ràng buộc xưởng/tài khoản và xử lý đồng thời/gửi lặp bằng transaction. Tài liệu hồ sơ demo lưu cục bộ; không đưa giấy tờ thật vào đây. Khi tích hợp cần upload riêng có xác thực, URL có kiểm soát và không đặt giấy tờ vào `public/` hay API công khai.

Chưa có cấp mật khẩu/email, xác minh địa chỉ thực, đồng bộ nhiều thiết bị, lưu file trên server hoặc thông báo trực tuyến. Các tài khoản cố định, ảnh xưởng và tin mẫu hoàn toàn hư cấu. Hai hộ Gia Hưng/Phúc Lộc hỗ trợ hộp nhận báo giá độc lập để demo điều phối; các màn hình catalog/hồ sơ cũ của xưởng vẫn là bộ dữ liệu một xưởng hiện hành. Tách đầy đủ catalog/hồ sơ của mọi hộ phụ thuộc nguồn dữ liệu và phân quyền backend của nhóm.
