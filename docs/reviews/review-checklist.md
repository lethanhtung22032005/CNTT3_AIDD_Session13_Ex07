# Checklist review cho web đặt phòng

Dùng khi review một thay đổi, trước khi nhận. Mỗi câu trả lời Đạt, Không đạt hoặc Chưa kiểm, kèm bằng chứng (dòng mã, lệnh đã chạy, ảnh). Không ghi Đạt chỉ vì báo cáo của agent nói vậy.

## 1. Đúng yêu cầu

| # | Câu hỏi | Cách kiểm |
|---|---|---|
| 1.1 | Từng ý trong yêu cầu có chạy đúng trên web không? | Tách `docs/change-request.md` thành từng ý, mở web và bấm thử từng ý |
| 1.2 | Màn hình còn đúng ngay sau khi dữ liệu đổi, không cần tải lại trang không? | Chọn lần lượt từng giá trị lọc, hủy một lịch, nhìn danh sách trước khi tải lại. Trong mã: `useMemo` và `useEffect` phải liệt kê đủ biến chúng dùng |

## 2. Đường sai

| # | Câu hỏi | Cách kiểm |
|---|---|---|
| 2.1 | Khi API trả lỗi hoặc mất mạng, người dùng có thấy lời báo tiếng Việt không? | Tìm mọi `fetch` trong diff, xem có kiểm `response.ok` và có `catch` không. Tắt máy chủ rồi bấm thử |
| 2.2 | Dữ liệu sai, trống hoặc `id` không tồn tại có được trả 4xx và máy chủ vẫn chạy không? | Gửi JSON hỏng, `null`, `id` 9999 vào đường API vừa đổi, rồi gọi `/api/health` |

## 3. Quyền và bảo mật

| # | Câu hỏi | Cách kiểm |
|---|---|---|
| 3.1 | Có thao tác nào làm mất dữ liệu không? Hủy lịch chỉ được đổi trạng thái (`AGENTS.md` mục 7) | `grep -rniE "DELETE\|DROP" server src`, rồi hủy một lịch và gọi `GET /api/bookings` xem dòng đó còn không |
| 3.2 | Thay đổi có mở thêm đường API nào mà ai cũng gọi được không? Dữ liệu người dùng có bị ghép vào câu SQL không? | So các `request.method` và `url.pathname` trong diff với yêu cầu. Câu SQL phải dùng `?` |

## 4. Test

| # | Câu hỏi | Cách kiểm |
|---|---|---|
| 4.1 | Có test nào trượt nếu bỏ hành vi mới đi không? | Xem diff có đổi `tests/` không. Bỏ thử đoạn mã mới rồi chạy `npm test`: vẫn qua hết nghĩa là chưa được test |
| 4.2 | `npm test` có qua hết, và phần nào test không chạm tới? | Tự chạy `npm test`. Phần giao diện không có test thì phải bấm thử và lưu ảnh |

## 5. Làm thừa

| # | Câu hỏi | Cách kiểm |
|---|---|---|
| 5.1 | Mỗi đoạn trong diff phục vụ ý nào của yêu cầu? | Đi từng đoạn trong diff, ghi ý tương ứng. Đoạn không có ý nào là làm thừa |
| 5.2 | Báo cáo của agent có kể đủ mọi thay đổi không? | Đặt `docs/agent-report.md` cạnh danh sách file và đường API trong diff, ghi ra điều không được nhắc |
