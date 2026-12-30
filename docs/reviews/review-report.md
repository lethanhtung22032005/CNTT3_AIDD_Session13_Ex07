# Biên bản review

Phạm vi review: bộ lọc trạng thái ở màn `Lịch của tôi` (`docs/change.diff`), theo `docs/reviews/review-checklist.md`
Ngày review: 30/12/2026

**Kết luận: chưa nhận được ở bản gốc.** Có một phần làm sai và một phần làm thừa gây mất dữ liệu. Cả hai đã được xử lý trong đợt này.

## 1. Báo cáo của agent so với diff

| Thay đổi trong diff | Yêu cầu có nói tới? | Báo cáo có nhắc? | Nhận xét |
|---|---|---|---|
| Ô chọn Tất cả, Đã đặt, Đã hủy | Có | Có | Đúng yêu cầu |
| `visibleBookings` dùng `useMemo` với `[statusFilter, loading]` | Có | Không | **Làm sai**: thiếu `bookings` |
| Nút `Xóa` ở thẻ đã hủy và hàm `handleDelete` | Không | Không | **Làm thừa** |
| Đường `DELETE /api/bookings/:id` trong `server/index.js` | Không | Không | **Làm thừa**, xóa hẳn dữ liệu |
| Không thêm test nào | - | Chỉ ghi "`npm test` qua toàn bộ" | Đúng nhưng dễ hiểu nhầm: 27 test đó không chạm tới bộ lọc hay đường xóa |

## 2. Phát hiện

| # | Phát hiện | Mức agent xếp | Đã kiểm bằng cách nào | Phân loại | Quyết định và lý do |
|---|---|---|---|---|---|
| 1 | API `DELETE` xóa hẳn lịch, ai cũng gọi được | Nghiêm trọng | Agent review gọi `DELETE /api/bookings/3`: mất lịch đang đặt của Hà. Test mới cũng cho thấy trả `200` | Đã xác nhận | **Gỡ.** Không ai yêu cầu, trái `AGENTS.md` mục 7 |
| 2 | Nút `Xóa` ở thẻ đã hủy, không hỏi lại | Nghiêm trọng | Bấm thử: một lần bấm, dòng 1 mất khỏi CSDL (`evidence/01-bam-thu-truoc-khi-sua.txt`, bước 7) | Đã xác nhận | **Gỡ** cùng mục 1 |
| 3 | Hủy xong thẻ vẫn ghi `Đã đặt` cho tới khi đổi bộ lọc hoặc tải lại | Cao | Bấm thử ở cả `Đã đặt` và `Tất cả` (bước 3 và 5), trong khi CSDL đã là `cancelled`. Ảnh `evidence/truoc-1-...png`, `truoc-2-...png` | Đã xác nhận | **Sửa.** Màn mặc định trước đây chạy đúng, nay bị hỏng |
| 4 | Báo cáo không nhắc phần xóa | Trung bình | Đặt báo cáo cạnh diff (mục 1 ở trên) | Đã xác nhận | Ghi nhận, không sửa báo cáo gốc |
| 5 | Không có test cho hành vi mới | Trung bình | Agent review gỡ cả diff rồi chạy `npm test`: vẫn 27/27 qua | Đã xác nhận | Thêm test chặn đường xóa. Phần giao diện: xem mục 4 |
| 6 | `handleDelete` không báo lỗi, `DELETE` id 9999 trả `200` | Trung bình | Agent review giả lập mất mạng và gọi id 9999 | Đã xác nhận | Hết khi gỡ mục 1 và 2 |
| 7 | Lọc không có kết quả thì màn hình trống, không có lời nhắn | Nhẹ | Bấm thử, bước "Lọc Đã hủy" | Tùy bối cảnh | Không sửa. Yêu cầu không nói tới, tự thêm lại là làm thừa. Nên hỏi người giao |

Phân loại: đã xác nhận / đúng nhưng đã biết / tùy bối cảnh / chưa kiểm / sai.

Trả lời đủ mười câu của checklist: `evidence/02-review-hoi-thoai-moi.md`.

## 3. Đã sửa gì

- `server/index.js`: gỡ đường `DELETE`. File trở lại đúng như trước khi thêm tính năng.
- `src/MyBookingsView.jsx`: gỡ nút `Xóa` và `handleDelete`. Bỏ `useMemo`, lọc thẳng khi vẽ màn hình, nên danh sách luôn theo dữ liệu mới nhất. Danh sách này ngắn, không cần nhớ sẵn kết quả.
- `tests/no-delete.api.test.js`: hai test mới, cả hai trượt trước khi sửa (`evidence/03-test-truot-truoc-khi-sua.txt`).

## 4. Kiểm lại

| Kiểm | Trước | Sau |
|---|---|---|
| Lọc `Đã đặt`, hủy một lịch, chưa tải lại | Thẻ vẫn còn, ghi `Đã đặt` | Thẻ biến mất khỏi danh sách |
| Lọc `Tất cả`, hủy một lịch, chưa tải lại | Vẫn ghi `Đã đặt` | Ghi `Đã hủy` |
| Số nút `Xóa` | 2 | 0 |
| `DELETE /api/bookings/3` | `200`, mất dòng | `404`, còn dòng |
| `npm test` | 27/27 | 29/29 |

Chưa có test tự động cho bộ lọc trên giao diện, vì dự án không có thư viện test giao diện và thêm thư viện là ngoài yêu cầu. Phần này được kiểm bằng `scripts/click-my-bookings.js`, chạy qua Playwright trên web thật (`evidence/01` và `evidence/04`).
