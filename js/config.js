/* ==========================================================================
   CHIIKAWA: Surprise nhỏ xíu của Chiikawa — file cấu hình
   --------------------------------------------------------------------------
   ✏️  Đây là file duy nhất cần sửa để cá nhân hóa món quà.
   Mở file này bằng Notepad / VS Code, sửa các giá trị dưới đây, lưu lại,
   tải lại trang (F5) — xong. Không cần cài đặt gì thêm.

   1. `name`      — biệt danh trên hộp quà. `cardName` là tên trên thiệp cuối.
   2. `message`   — lời chúc. Mỗi phần tử của mảng = 1 dòng xuống hàng.
   3. `kicker`    — nhãn nhỏ phía trên tiêu đề trang kỷ niệm.
   4. `wallTab`   — nhãn tab của trang kỷ niệm.
   5. `photos`    — 6 ô ảnh trên trang kỷ niệm (KỶ NIỆM):
                    - `src`      : đường dẫn ảnh. Hỗ trợ .jpg / .jpeg / .png / .webp
                                   (đặt ảnh vào thư mục `assets/PIC/` rồi trỏ `src`
                                   tới đúng tên file trong đó).
                    - `caption`  : chú thích dưới ảnh (tùy chọn, có thể bỏ trống).
                    - `position` : object-position riêng cho từng ảnh, ví dụ
                                   '50% 50%' (ngang  trước, dọc sau). Bỏ trống
                                   thì dùng mặc định của khung.
                    Không có `voucher` và bỏ `src` → ô đó hiển thị khung trống sẵn dán ảnh.

   Khi đưa lên GitHub Pages, các ảnh cũng sẽ công khai.
   Với ô trống, thêm voucher, icon và joke để tạo phiếu quà lật được.
   ========================================================================== */

window.CHIKAWA_GIFT = {

  /* ---- Tên hiển thị ------------------------------------------------------- */
  name: 'Gấu Trúc', // ← đổi thành tên thật nếu muốn, ví dụ: 'Linh'
  cardName: 'Cúc Gấu Trúc',

  /* ---- Lời chúc (mỗi dòng 1 phần tử) -------------------------------------- */
  message: [
    'Chúc bẹn Cúc một ngày SN vui vẻ!',
    'Đừng ghim tao vụ hù này.'
  ],

  /* ---- Nhãn phụ (thường không cần sửa) ------------------------------------ */
  kicker: 'Chúc mừng sinh nhật,',
  wallTab: 'Ba giai đoạn bấm link Big Bro gửi',

  /* ---- 6 ô ảnh trên trang kỷ niệm ----------------------------------------- */
  photos: [
    { src: 'assets/PIC/01.webp', caption: 'Lúc thấy web lỗi.', position: '50% 30%' },
    { voucher: 'Thẻ miễn cà khịa', icon: 'assets/characters/poses/chiikawa-fly.png', joke: 'Có hiệu lực 24 giờ. Tính từ hôm qua.' },
    { voucher: 'Xóa ảnh dìm', icon: 'assets/characters/poses/hachiware-happy.png', joke: 'Mày ráng giấu hình dìm m đi, mốt t đào được là m chết nha con.' },
    { src: 'assets/PIC/04.webp', caption: 'Lúc vẫn tin cái nút Reset.', position: '35% 42%' },
    { voucher: 'Một lời khen', icon: 'assets/characters/usagi.png', joke: 'Gấu Trúc có gu chọn bạn tốt đấy. Ví dụ như Big Bro.' },
    { src: 'assets/PIC/06.webp', framed: true, alt: 'Gấu Trúc cầm bó hoa hồng', caption: 'Lúc nhớ ra đứa nào gửi link.', position: '50% 50%' }
  ]
};
