# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Đọc `docs/specs/weekly-booking.md` (mục 4 và 5) và `tests/booking-basics.test.js`, lập bảng đối chiếu xem mỗi tiêu chí và trường hợp biên của chuỗi lặp đang được test nào canh. | Trả về bảng đối chiếu 15 dòng, chỉ rõ `tests/booking-basics.test.js` chỉ có 2 test cho đặt lặp (`3 tuần không trùng`, `trùng 1 tuần báo 409`) và chỉ test `scope: 'single'` khi hủy. | Tự mở `tests/booking-basics.test.js` kiểm tra lại 4 dòng (dòng 32–38, 40–44, 46–53, 46–58), xác nhận bảng đối chiếu đúng. Chọn 3 chỗ bỏ trống đáng lo nhất: hủy `following`, `skipConflicts` + trùng toàn bộ, và biên `weeks` (2..12). |
| 2 | Với từng chỗ trong 3 chỗ đã chọn, làm hỏng code trong `server/index.js`, chạy `npm test` lưu minh chứng rồi hoàn trả code về nguyên trạng. | Cả 3 lần làm hỏng (`scope === 'following'`, `skipConflicts`, kiểm tra `weeks`) đều cho kết quả `tests 8, pass 8, fail 0`, lưu vào `evidence/02-mutation-before-gap1..3.txt` và trả lại `server/index.js`. | Đọc 3 tệp log xác nhận cả 3 lỗi thật sự lọt qua bộ test cũ. Quyết định bổ sung bộ test mới cho 3 chỗ này. |
| 3 | Viết tệp test mới `tests/weekly-booking-gaps.test.js` canh 3 chỗ bỏ trống dựa trên kết quả mong đợi ở mục 4 và 5 của đặc tả, không sửa code sản phẩm. | Tạo 7 test mới trong `tests/weekly-booking-gaps.test.js`; chạy `npm test` đạt `15/15` pass. | Kiểm `git diff 707da72 -- server src` xác nhận không sửa code sản phẩm. Commit tệp test mới (`fb01189`). |
| 4 | Làm hỏng lại đúng 3 chỗ vừa rồi, chạy `npm test` để xác nhận bộ test mới bắt được (đỏ), rồi hoàn trả code và kiểm `git status`. | Lần 1 đỏ 1 test, lần 2 đỏ 1 test, lần 3 đỏ 3 test; hoàn trả xong chạy `npm test` đạt `15/15` pass, `server/index.js` không còn thay đổi. | Đọc log `evidence/04-mutation-after-gap1..3-red.txt` và `evidence/05-final-green-and-status.txt`, xác nhận cả 3 chỗ đã được canh chặt và phần code sản phẩm sạch. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | `tests 8, pass 8, fail 0` | Không có (nhưng 3 đột biến đều lọt qua) | `707da72` |
| Đỏ (làm hỏng sau khi thêm test — Chỗ 1) | `npm test` | `tests 15, pass 14, fail 1` | `hủy các buổi còn lại từ giữa chuỗi...` fail vì buổi thứ 3 không bị hủy | thử tạm (đã revert) |
| Đỏ (làm hỏng sau khi thêm test — Chỗ 2) | `npm test` | `tests 15, pass 14, fail 1` | `trùng một phần và chọn skipConflicts=true...` fail vì trả `409` thay vì `201` | thử tạm (đã revert) |
| Đỏ (làm hỏng sau khi thêm test — Chỗ 3) | `npm test` | `tests 15, pass 12, fail 3` | 3 test biên `weeks: 1`, `weeks: 13`, `weeks: 3.5` fail vì không trả `400` | thử tạm (đã revert) |
| Xanh (cuối cùng) | `npm test` | `tests 15, pass 15, fail 0` | Không có | `fb01189` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Tắt nhánh `scope === 'following'` trong `server/index.js` (trước khi thêm test) | Xanh (`8/8` pass) | Viết test hủy `following` từ giữa chuỗi và biên buổi sau đã hủy trước đó; làm hỏng lại -> Đỏ (`14/15` pass, `1` fail), rồi hoàn trả code. |
| Bỏ điều kiện `!skipConflicts` trong `server/index.js` (trước khi thêm test) | Xanh (`8/8` pass) | Viết test `skipConflicts: true` đặt các tuần trống + test trùng toàn bộ tuần; làm hỏng lại -> Đỏ (`14/15` pass, `1` fail), rồi hoàn trả code. |
| Tắt điều kiện kiểm tra `!Number.isInteger(weeks) \|\| weeks < 2 \|\| weeks > 12` (trước khi thêm test) | Xanh (`8/8` pass) | Viết 3 test cho `weeks = 1`, `weeks = 13`, `weeks = 3.5`; làm hỏng lại -> Đỏ (`12/15` pass, `3` fail), rồi hoàn trả code. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không có chỗ lệch trong quá trình triển khai. Trong quá trình kiểm tra, tôi đã đối chiếu trực tiếp `tests/booking-basics.test.js` với `docs/specs/weekly-booking.md` (mục 4 và 5) để chắc chắn kỳ vọng trong test lấy từ đặc tả chứ không chép từ code, kiểm `git diff 707da72 -- server src` để chắc chắn không chạm vào code sản phẩm, và kiểm đủ 3 vòng làm hỏng trước/sau.
- Phát hiện bằng cách nào: Mở đọc trực tiếp từng dòng test trong `tests/booking-basics.test.js` và `tests/weekly-booking-gaps.test.js`, đối chiếu kết quả trong `evidence/`.
- Đã xử lý và kiểm lại ra sao: Sau khi hoàn trả toàn bộ các đột biến thử nghiệm, chạy lại `npm test` (`15/15` pass) và `git status` xác nhận thư mục code sản phẩm hoàn toàn sạch.

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?**
  Tệp `tests/weekly-booking-gaps.test.js` bổ sung 7 test cho 3 lỗ hổng:
  1. Hai test hủy `following` tạo chuỗi 3 tuần, gửi `PATCH /api/bookings/:id/cancel` với `{scope: 'following'}` tại tuần 2 và mong tuần 1 vẫn `booked`, tuần 2–3 thành `cancelled` (kể cả khi tuần 3 đã hủy lẻ từ trước).
  2. Hai test xử lý trùng chuỗi: (a) có 1 tuần bị chặn, gửi `POST /api/bookings` với `repeatWeekly: true, weeks: 3, skipConflicts: true` và mong `201` với đúng 2 tuần trống cùng `seriesId`, lịch chặn giữ nguyên; (b) tất cả tuần bị chặn, mong `409`, không có `partialConflict: true`, không lưu lịch mới.
  3. Ba test phạm vi số tuần gửi `repeatWeekly: true` với `weeks: 1`, `weeks: 13`, `weeks: 3.5` và mong `400`, không có bản ghi nào được tạo.
- **Bộ test còn chưa canh điều gì?**
  - Chưa có test tự động cho trường hợp biên 4.3 (tuần có lịch `Đã hủy` được coi là trống khi đặt lặp), biên 4.6 (chuyển tháng/chuyển năm khi cộng 7 ngày như `2026-12-28` -> `2027-01-04`), biên 4.5 (hủy `following` ở buổi cuối chuỗi), biên 4.7 (chỉ còn đúng 1 tuần trống sau khi bỏ tuần trùng), và các tiêu chí giao diện web/mobile (mục 4.8, 5.4, 5.7).
