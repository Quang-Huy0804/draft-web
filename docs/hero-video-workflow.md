# Video vòng lặp ở trang chủ

Theo yêu cầu mới, hero dùng video người dùng cung cấp, tự phát, tắt tiếng và lặp lại. Không pin hero, không tua video theo cuộn và không có thanh tiến trình phim/chapter.

## Media

- Nguồn: `Seamless_looping_hand_motion_image_569fd97e_1080p.mp4`, 1920 × 1080, khoảng 7.85 giây.
- Desktop: `public/media/pottery-hero-loop-desktop-v1.mp4`, H.264 1080p.
- Mobile: `public/media/pottery-hero-loop-mobile-v1.mp4`, H.264 720p.
- Cả hai bản bỏ audio, giữ 24 fps, dùng faststart. Không chỉnh sửa hay loại bỏ nội dung hình ảnh trong video nguồn.
- Poster: `public/media/pottery-hero-loop-poster-v1.jpg`, lấy từ frame đầu của video.

## Thay video

```bash
npm run hero:prepare -- /absolute/path/to/hero-loop.mp4
```

Script tạo media tối ưu và cập nhật `lib/hero-media.ts`.

## Hoạt động

`components/video-hero.tsx` dùng HTML video với `autoPlay`, `loop`, `muted`, `playsInline`. Theo yêu cầu giao diện, không hiển thị nút tạm dừng/phát. Poster hiện khi media đang tải hoặc lỗi. Khi người dùng bật giảm chuyển động, hero dùng poster tĩnh. GSAP chỉ chạy hiệu ứng xuất hiện chữ của hero; ScrollTrigger của các phần bên dưới vẫn được giữ lại.

`hero-media-workflow.json` là bản lưu quy trình Higgsfield trước đây, không điều khiển video đang sử dụng.
