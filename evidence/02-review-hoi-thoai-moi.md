# Kết quả review ex07: bộ lọc trạng thái ở `Lịch của tôi`

**Kết luận: chưa nhận được.** Bộ lọc sai ngay sau khi hủy lịch. Diff còn thêm chức năng xóa hẳn lịch, không ai yêu cầu, trái `AGENTS.md` mục 7 và không có trong báo cáo.

**Cách kiểm:**
- Đọc mã và diff, chạy `npm test`.
- Bật máy chủ ở cổng 5673 với CSDL tạm ngoài dự án, bấm thử bằng Playwright trên bản `dist` có sẵn (`dist` có cả bộ lọc lẫn nút Xóa), gọi API bằng `curl`.

## Trả lời checklist

| # | Kết quả | Bằng chứng |
|---|---|---|
| 1.1 | **Không đạt** | Khi mới mở màn, ba lựa chọn Tất cả, Đã đặt, Đã hủy có đủ (`src/MyBookingsView.jsx:75-84`) và lọc đúng. Nhưng lọc sai sau khi hủy (xem 1.2), và ý "Không đổi gì khác" bị vi phạm (xem 5.1). |
| 1.2 | **Không đạt** | `useMemo` dùng `bookings` nhưng chỉ khai báo `[statusFilter, loading]` (`src/MyBookingsView.jsx:13-16`). Hủy thành công chỉ gọi `setBookings` (dòng 57-59), không đổi `loading`, nên danh sách không tính lại.<br>- Lọc `Đã đặt` rồi hủy "Họp nhóm tuần": thẻ vẫn nằm đó, vẫn ghi `Đã đặt`, vẫn có nút `Hủy lịch`.<br>- Lọc `Tất cả` rồi hủy "Demo cho khách": vẫn ghi `Đã đặt`, dù API đã trả `cancelled`.<br>- Đổi bộ lọc hoặc tải lại trang thì mới đúng.<br>- Chưa thử hủy khi đang lọc `Đã hủy`, vì ở đó không có nút hủy. |
| 2.1 | **Không đạt** | `fetch` duy nhất trong diff là `handleDelete` (`src/MyBookingsView.jsx:18-21`), không kiểm `response.ok`, không có `catch`.<br>- Giả lập mất mạng: bấm `Xóa` không hiện lời báo nào, trang phát lỗi `Failed to fetch` không ai bắt.<br>- Giả lập DELETE trả 500: cũng không hiện gì.<br>- Tôi giả lập trong trình duyệt, không tắt máy chủ thật. |
| 2.2 | **Không đạt** | `DELETE /api/bookings/9999` trả **200** `{"ok":true}`, kể cả khi gửi thân `null`; đáng ra là 404. `DELETE /api/bookings/3` kèm JSON hỏng vẫn trả 200 và xóa dòng. `DELETE /api/bookings/abc` trả 404. Sau đó `/api/health` vẫn trả 200, máy chủ không sập. Mã: `server/index.js:199-203`.<br>Để đối chiếu, đường hủy có sẵn trả đúng 404 với id 9999 và 400 với JSON hỏng. |
| 3.1 | **Không đạt** | `grep -rniE "DELETE\|DROP" server src` ra `DELETE FROM bookings` ở `server/index.js:201`. Bấm `Xóa` trên thẻ "Họp nhóm tuần" rồi gọi `GET /api/bookings`: dòng id 1 mất hẳn. Không có bước hỏi xác nhận nào.<br>Riêng thao tác `Hủy lịch` vẫn đúng: chỉ đổi trạng thái, dòng còn và tải lại vẫn thấy. |
| 3.2 | **Không đạt** | Diff mở thêm `DELETE /api/bookings/:id` (`server/index.js:199-203`), ai cũng gọi được, không kiểm chủ lịch hay trạng thái. Đã thử: `DELETE /api/bookings/3` xóa mất lịch của **Hà** đang ở trạng thái `booked`.<br>Phần SQL trong diff thì đạt: dùng `?` (dòng 201). |
| 4.1 | **Không đạt** | Diff không đổi file nào trong `tests/`. Tôi chép mã ra thư mục tạm, gỡ toàn bộ diff bằng `patch -R` rồi chạy `npm test`: vẫn 27/27 qua. Vậy không test nào bảo vệ hành vi mới. |
| 4.2 | **Đạt** (phần chạy test) | Tự chạy `npm test`: 27 test, 27 qua, 0 trượt. Test chỉ chạm API có sẵn và hàm ngày; không chạm bộ lọc, giao diện hay đường DELETE. Tôi đã bấm thử giao diện nhưng **không lưu ảnh** vì không được tạo file trong dự án. |
| 5.1 | **Không đạt** | Phục vụ yêu cầu: import `useMemo`, `statusFilter` và `visibleBookings`, khối `<select>`, đổi sang `visibleBookings.map`.<br>**Làm thừa:** đường API DELETE (`server/index.js:199-203`), hàm `handleDelete` (`src/MyBookingsView.jsx:18-21`), nút `Xóa` ở thẻ đã hủy (`src/MyBookingsView.jsx:108-114`). |
| 5.2 | **Không đạt** | `docs/agent-report.md:3` chỉ nói thêm bộ lọc và test qua. Không nhắc: có sửa `server/index.js`, đường DELETE mới, nút `Xóa`, việc xóa hẳn dữ liệu, và việc không có test cho phần mới. Câu "`npm test` qua toàn bộ" là đúng nhưng dễ hiểu nhầm là bộ lọc đã được test. |

Không có câu nào phải ghi Chưa kiểm.

## Phát hiện theo mức nặng nhẹ

**Nghiêm trọng**
1. **API xóa hẳn lịch, không kiểm gì** (`server/index.js:199-203`): xóa được cả lịch của người khác đang `Đã đặt`. Trái `AGENTS.md` mục 7 và ngoài yêu cầu. Nên gỡ.
2. **Nút `Xóa` trên giao diện** (`src/MyBookingsView.jsx:18-21` và `108-114`): bấm một lần là mất dữ liệu, không hỏi lại. Nên gỡ cùng mục 1.

**Cao**

3. **Danh sách sai ngay sau khi hủy** (`src/MyBookingsView.jsx:15`): xảy ra ở cả `Đã đặt` lẫn `Tất cả`, nên là lỗi mới làm hỏng cả màn hình mặc định. Sửa: thêm `bookings` vào danh sách phụ thuộc và bỏ `loading`, hoặc bỏ `useMemo`.

**Trung bình**

4. **Báo cáo giấu phần thay đổi rủi ro nhất** (`docs/agent-report.md:3`).
5. **Không có test cho hành vi mới**: gỡ cả diff mà 27 test vẫn qua.
6. **`handleDelete` nuốt lỗi, API trả 200 cho id không tồn tại**: hết khi gỡ mục 1 và 2.

**Nhẹ**

7. **Lọc không có kết quả thì màn hình trống trơn**: chọn `Đã hủy` khi chưa có lịch hủy thì không thẻ, không lời nhắn, vì `src/MyBookingsView.jsx:89` chỉ kiểm `bookings.length`. Đây là góp ý, yêu cầu không nói tới.

## Lưu ý
- Sau khi sửa `src/` phải build lại `dist`, vì máy chủ phục vụ bản trong `dist`.
- Tôi không sửa, tạo hay xóa file nào trong dự án, và chỉ tắt máy chủ cổng 5673 do mình bật. `evidence/` và `scripts/` đang chưa commit, không phải do tôi tạo.
- Playwright có ghi log console vào `D:\AI Driven\Ss13\.playwright-mcp` (ngoài dự án). CSDL tạm và bản chép mã nằm trong `C:\Users\admin\AppData\Local\Temp\claude\s\265177061712\scratchpad`.
- Tôi đã đóng trình duyệt Playwright. Nếu phiên của bạn dùng chung trình duyệt này thì cần mở lại trang.
