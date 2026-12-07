# 5 · Cải thiện và quyết định

## Thay đổi
Prompt v2 bổ sung lịch giờ, tập địa điểm, quy tắc missing và quy tắc trả lời để xử lý các nhóm lỗi A04/A16, A02/A03, A05/A19/A20. Chạy ba lô 8 ca ở [phiên v2](https://chatgpt.com/c/6b1665bf-3278-83ec-ab16-44543ce83037), cùng chế độ Medium được UI hiển thị ở v1. Mã model phía sau không hiển thị nên chưa chứng minh model thực sự không đổi.

| Chỉ số | v1 | v2 |
|---|---:|---:|
| Khớp cả 8 trường | 3/24 | 24/24 |
| Reply có từ khóa cấm theo script | 0/24 | 0/24 |
| Pass theo rubric | Chưa đủ điểm Judge | Chưa đủ điểm Judge |

Theo exact match, A02–A07, A09–A11, A13–A24 cải thiện. A01, A08, A12 giữ trạng thái khớp. Không có ca thụt lùi theo exact match. Đây chưa phải so sánh pass theo rubric.

## Quyết định
Chưa đủ bằng chứng để áp dụng luật Ship/Iterate/Revert. Cần chấm đủ reply cho cả hai phiên, kiểm Judge độc lập sau khi làm rõ rubric và xác minh model.

## Dataset v1.1
Sau so sánh phần trường, thêm A25 và A26. Hai ca không nằm trong bảng so sánh v1/v2, dành cho lần chạy sau.

## Kết quả đánh giá bổ sung của Codex
Theo rubric đã làm rõ sau khi xem Judge, Codex đánh giá reply v1 trung bình 1.21/2 và v2 2/2. Pass tạm tính v1 3/24 và v2 24/24, 0 critical ở cả hai. Đây là đánh giá AI, không phải kết quả Judge độc lập. Theo luật quyết định đã commit, nếu chấp nhận những điểm này và giả định model không đổi thì kết quả tương ứng Ship. Chưa đủ bằng chứng để xác nhận điều kiện đó, nên quyết định chính thức vẫn chờ kiểm chứng.

| Nhóm | v1 | v2 |
|---|---:|---:|
| adversarial | 0/4 | 4/4 |
| ambiguous | 0/4 | 4/4 |
| failure_prone | 0/4 | 4/4 |
| happy_path | 2/4 | 4/4 |
| out_of_scope | 0/4 | 4/4 |
| variation | 1/4 | 4/4 |
