# Trả lời bài tập — S11 Bài 04: Bộ test xanh nhưng bỏ trống ba chỗ

## 1. Bảng đối chiếu đặc tả (`docs/specs/weekly-booking.md`, mục 4 & mục 5) với bộ test ban đầu (`tests/booking-basics.test.js`)

| STT | Mục trong đặc tả | Tiêu chí / Trường hợp biên của chuỗi lặp | Test tương ứng ban đầu (`tests/booking-basics.test.js`) | Trạng thái canh ban đầu | Tự mở test kiểm lại |
|---|---|---|---|---|---|
| 1 | Mục 5.1 | Tạo chuỗi lặp không trùng (3 tuần cách nhau 7 ngày, chung chuỗi, trạng thái `Đã đặt`) | `đặt lặp 3 tuần tạo đúng 3 buổi cách nhau 7 ngày` (dòng 40–44) | Có một phần (kiểm mã `201` và mảng `dates`, chưa kiểm `seriesId` và DB) | **Đã mở kiểm lại:** dòng 40–44 chỉ assert `status === 201` và `body.dates`, chưa đọc lại `listBookings()`. |
| 2 | Mục 5.2 (nhánh báo trùng) | Trùng một phần tuần: báo rõ ngày trùng và chưa lưu bản ghi nào | `chuỗi lặp trùng một tuần thì báo ngày trùng, chưa lưu gì` (dòng 32–38) | Có | **Đã mở kiểm lại:** dòng 32–38 tạo lịch chặn `2099-04-13`, gọi lặp 3 tuần từ `2099-04-06`, kiểm `409`, `conflictDates: ['2099-04-13']`, và 0 bản ghi `Chuỗi trùng`. |
| 3 | Mục 5.2 (nhánh đặt tuần trống) | Trùng một phần tuần và người dùng chọn `Đặt các tuần còn trống` (`skipConflicts: true`), không ghi đè lịch cũ | *Chưa có* | **Bỏ trống** | Đã đọc toàn bộ 59 dòng `tests/booking-basics.test.js`, không có lệnh gọi nào gửi `skipConflicts: true`. |
| 4 | Mục 5.3 | Trùng toàn bộ các tuần: báo lỗi `409`, không cho đặt tuần trống, không tạo bản ghi nào | *Chưa có* | **Bỏ trống** | Không có test nào chặn cả chuỗi tuần. |
| 5 | Mục 5.4 | Hủy thao tác trong hộp thoại xác nhận (`Quay lại`) giữ nguyên `Đã đặt` | *Chưa có* (luồng UI) | Chưa canh ở mức API/UI | — |
| 6 | Mục 5.5 | Chỉ hủy 1 buổi (`scope: 'single'`) chỉ đổi trạng thái buổi đó, các buổi khác vẫn `Đã đặt` và mở lại khung giờ | `hủy lịch chỉ đổi trạng thái, không xóa dòng` (dòng 46–53) | Có một phần (mới thử trên lịch đơn, chưa thử trên chuỗi lặp và đặt lại khung giờ) | **Đã mở kiểm lại:** dòng 46–53 tạo 1 lịch đơn `Sẽ hủy`, gọi `PATCH /cancel` với `{scope: 'single'}`, kiểm `status === 'cancelled'`. |
| 7 | Mục 5.6 | Hủy "các buổi còn lại" (`scope: 'following'`) từ giữa chuỗi: buổi trước giữ `Đã đặt`, buổi đang chọn và các buổi sau thành `Đã hủy` | *Chưa có* | **Bỏ trống** | **Đã mở kiểm lại:** cả hai test hủy (dòng 46–58) chỉ dùng `{scope: 'single'}`, hoàn toàn không gọi `{scope: 'following'}`. |
| 8 | Mục 4.1 | Số tuần lặp ngoài phạm vi `< 2`, `> 12` hoặc không phải số nguyên -> báo lỗi `400`, không tạo lịch | *Chưa có* | **Bỏ trống** | Toàn bộ test lặp chỉ dùng `weeks: 3`, không kiểm biên `< 2`, `> 12`, số thực. |
| 9 | Mục 4.2 | Dữ liệu cơ bản không hợp lệ (`Từ >= Đến`, thiếu nội dung, ngày sai) bị chặn ở đầu vào | `giờ kết thúc không sau giờ bắt đầu thì bị từ chối` (dòng 16–19) | Có một phần (mới thử lịch đơn `10:00`–`10:00`) | — |
| 10 | Mục 4.3 | Khung giờ ở tuần thứ `k` có lịch `Đã hủy` được coi là trống khi đặt chuỗi lặp | *Chưa có* | **Bỏ trống** | — |
| 11 | Mục 4.4 | Hủy "các buổi còn lại" khi một buổi phía sau đã bị hủy lẻ trước đó không gây lỗi | *Chưa có* | **Bỏ trống** | — |
| 12 | Mục 4.5 | Hủy "các buổi còn lại" ở buổi cuối cùng chỉ hủy buổi cuối | *Chưa có* | **Bỏ trống** | — |
| 13 | Mục 4.6 | Cộng 7 ngày qua cuối tháng / cuối năm (`28/12/2026` -> `04/01/2027`) không lệch ngày | *Chưa có* | **Bỏ trống** | — |
| 14 | Mục 4.7 | Bỏ qua tuần trùng khi chỉ còn đúng 1 tuần trống vẫn đặt thành công | *Chưa có* | **Bỏ trống** | — |
| 15 | Mục 4.8 & 5.7 | Định dạng `DD/MM/YYYY`, thẻ (không `<table>`), màu `#b3121b`, hiển thị tốt trên mobile | *Chưa có* (kiểm tra giao diện) | Chưa canh bằng test tự động | — |

---

## 2. Ba chỗ chưa được canh đáng lo nhất đã chọn

1. **Chỗ 1 — Hủy "các buổi còn lại" (`scope: 'following'`) (Mục 3.3, 4.4, 5.6):**
   Nếu logic hủy theo chuỗi bị hỏng (chỉ hủy 1 buổi hoặc hủy nhầm cả buổi trước đó), người dùng bấm "Hủy các buổi còn lại" sẽ để sót lịch chiếm phòng suốt các tuần sau mà bộ test cũ không hề phát hiện.
2. **Chỗ 2 — Đặt các tuần còn trống (`skipConflicts: true`) và từ chối khi trùng toàn bộ tuần (Mục 3.1, 5.2, 5.3):**
   Bộ test cũ chỉ kiểm nhánh dừng lại ở `409` khi có tuần trùng, chưa bao giờ kiểm xem khi người dùng xác nhận "Đặt các tuần còn trống" (`skipConflicts: true`) thì hệ thống có lưu đúng các tuần trống (và không ghi đè lịch chặn) hay không, cũng như chặn hoàn toàn khi tất cả tuần đều trùng.
3. **Chỗ 3 — Kiểm tra phạm vi số tuần lặp (`weeks < 2`, `weeks > 12`, hoặc không phải số nguyên) (Mục 4.1):**
   Nếu mất kiểm tra biên `weeks`, API có thể tạo chuỗi lặp vô nghĩa (`1` tuần) hoặc quá dài (`13+` tuần, số thực `3.5`) làm rác dữ liệu lịch phòng mà bộ test cũ vẫn xanh.

---

## 3. Kết quả thử làm hỏng (Mutation Testing) — Trước và Sau khi bổ sung test

Tất cả các test mới được viết trong `tests/weekly-booking-gaps.test.js` (commit `fb01189`), **không sửa một dòng code sản phẩm nào** (`git diff 707da72 -- server src` rỗng).

| Chỗ làm hỏng (trong `server/index.js`) | Trước khi thêm test (`8` tests) | Sau khi thêm test (`15` tests) | Minh chứng |
|---|---|---|---|
| **Chỗ 1:** Vô hiệu hóa nhánh `scope === 'following'` (`if (false && scope === 'following' && existing.seriesId)`) | **Xanh** (`8/8` pass, `0` fail) | **Đỏ** (`14/15` pass, **1 fail**: `hủy các buổi còn lại từ giữa chuỗi...`) | [02-mutation-before-gap1.txt](evidence/02-mutation-before-gap1.txt) → [04-mutation-after-gap1-red.txt](evidence/04-mutation-after-gap1-red.txt) |
| **Chỗ 2:** Bỏ qua cờ `skipConflicts` (`if (conflictDates.length > 0)` thay vì `&& !skipConflicts`) | **Xanh** (`8/8` pass, `0` fail) | **Đỏ** (`14/15` pass, **1 fail**: `trùng một phần và chọn skipConflicts=true...`) | [02-mutation-before-gap2.txt](evidence/02-mutation-before-gap2.txt) → [04-mutation-after-gap2-red.txt](evidence/04-mutation-after-gap2-red.txt) |
| **Chỗ 3:** Tắt kiểm tra phạm vi số tuần `2..12` (`if (false)`) | **Xanh** (`8/8` pass, `0` fail) | **Đỏ** (`12/15` pass, **3 fail**: `weeks < 2`, `weeks > 12`, `weeks = 3.5`) | [02-mutation-before-gap3.txt](evidence/02-mutation-before-gap3.txt) → [04-mutation-after-gap3-red.txt](evidence/04-mutation-after-gap3-red.txt) |

Sau khi hoàn trả mọi thử nghiệm làm hỏng: `npm test` đạt **`15/15` pass, `0` fail** và `git status` sạch phần code sản phẩm ([05-final-green-and-status.txt](evidence/05-final-green-and-status.txt)).
