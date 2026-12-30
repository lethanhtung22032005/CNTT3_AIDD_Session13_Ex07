# Nhật ký giao việc

Công cụ: Claude Code (Claude Opus 5.6). Bài này được giao trọn cho agent, kể cả phần soạn checklist và bấm thử trên web.

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Dán toàn bộ đề Bài 07, không kèm câu nào khác (tiếp theo phiên đã làm Bài 02 và 04) | Checklist, biên bản, bản sửa và hai test | Agent bấm thử bằng Playwright trước và sau khi sửa, chạy `npm test` (29/29 qua). Kết quả lưu trong `evidence/` |
| 2 | Agent chính giao cho một agent mới, không có bối cảnh của phiên này (lời giao ở dưới) | Trả lời mười câu trong checklist và bảy phát hiện (`evidence/02-review-hoi-thoai-moi.md`) | So với kết quả bấm thử của agent chính: hai bên cùng ra lỗi bộ lọc và nút `Xóa` |

Lời giao lần 2, nguyên văn:

```
Thư mục dự án: D:\AI Driven\Ss13\ex07\app

Hãy review thay đổi vừa thêm vào dự án này theo docs/reviews/review-checklist.md. Yêu cầu đã giao: docs/change-request.md. Báo cáo của agent: docs/agent-report.md. Thay đổi thật: docs/change.diff (đã nằm trong mã hiện tại). Quy tắc dự án: AGENTS.md.

Trả lời đủ từng câu trong checklist: Đạt, Không đạt hoặc Chưa kiểm, kèm bằng chứng là file và số dòng hoặc lệnh đã chạy. Câu nào không tự kiểm được thì ghi Chưa kiểm, không đoán. Cuối cùng liệt kê phát hiện theo mức nặng nhẹ. Trả lời bằng tiếng Việt.

Không sửa, tạo hay xóa file nào trong dự án. Được chạy npm test. Nếu cần bật máy chủ thì đặt biến môi trường DB_PATH trỏ tới một file tạm ngoài dự án và PORT khác 5190, 5191, 5591, rồi chỉ tắt đúng tiến trình bạn đã bật.
```

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Agent làm bộ lọc tự thêm nút `Xóa` và API `DELETE`, dù yêu cầu ghi "Không đổi gì khác". Báo cáo không nhắc tới. Bộ lọc cũng sai ngay sau khi hủy lịch.
- Phát hiện bằng cách nào: So `docs/agent-report.md` với `docs/change.diff`, rồi bấm thử trên web. Bấm `Xóa` làm mất dòng trong CSDL.
- Đã xử lý và kiểm lại ra sao: Gỡ phần xóa, sửa bộ lọc, thêm test, rồi bấm lại đúng các bước cũ. Thẻ đổi trạng thái ngay, không còn nút `Xóa`, dòng vẫn còn trong CSDL.
