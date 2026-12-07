# Nhật ký hỗ trợ AI

| Việc | Nguồn | Kiểm tra |
|---|---|---|
| Định nghĩa task, thêm 18 ca | Codex | Đối chiếu đề và script dataset, chưa có soát chéo bạn học |
| Vibe check, chạy 24 ca v1/v2 | Codex điều khiển ChatGPT qua Edge | Lưu output thực tế trong CSV, kiểm exact match bằng script |
| Rubric và quality bar | Codex | Commit 5cac646 trước v1, làm rõ điểm reply sau khi xem Judge |
| Kiểm Judge | Codex và ChatGPT Judge | 8 nhãn sơ bộ của Codex, không phải học viên chấm tay, 4/8 khớp lần đầu |
| Quyết định | Chưa hoàn tất | Cần hoàn tất chấm Judge, kiểm model và xác nhận độc lập |

Không có bằng chứng học viên hoặc bạn học đã chấm tay hay soát chéo các ca.

Codex đã đánh giá bổ sung 48 reply theo rubric làm rõ sau quan sát Judge. Các cột `codex_*` mang nhãn nguồn AI, không thay thế kết quả Judge hoặc nhãn tay độc lập.
