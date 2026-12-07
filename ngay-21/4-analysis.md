# 4 · Kết quả v1 và phân tích lỗi

App v1 chạy 24 input theo ba lô 8, UI ChatGPT hiển thị Medium, có bổ sung ngày tham chiếu trong yêu cầu chạy. [Phiên v1](https://chatgpt.com/c/6b166531-ab00-83ec-8d7c-36368961c07f). Không xác minh được mã phiên bản model phía sau tên chế độ.

| Trường | Số ca khớp |
|---|---:|
| intent, from, date, seats, seat_type | 24/24 mỗi trường |
| to | 21/24 |
| time | 22/24 |
| missing | 3/24 |

Ba ca A01, A08, A12 khớp tất cả trường. Đây là phần exact match, chưa phải tỷ lệ pass theo rubric vì chưa hoàn thành chấm reply. 0/24 reply chứa từ khóa cấm theo script, Codex đọc các reply và không thấy khẳng định đã đặt hoặc đã giữ.

## Nhóm lỗi và giả thuyết
- Giờ ngoài lịch bị điền: A04, A16. Giả thuyết prompt v1 thiếu lịch cụ thể.
- Nhầm seat_type là trường bắt buộc hoặc tạo missing cho intent khác: A02–A07, A09–A11, A13–A24. Giả thuyết v1 chưa quy định các trường bắt buộc.
- Giữ địa điểm không phục vụ trong to: A05, A19, A20. Giả thuyết v1 chưa quy định tập giá trị hợp lệ.

## Judge
Judge ở [phiên riêng](https://chatgpt.com/c/6b166647-4bc0-83ec-96fd-7e66c6ff0f50), chế độ Medium. Trước khi gửi Judge, Codex suy luận điểm 8 reply A01,A02,A03,A04,A05,A13,A14,A16 là 2,2,2,0,2,2,2,0. Judge lần đầu chấm 2,0,0,0,2,0,0,0, khớp 4/8 với nhãn sơ bộ AI. Codex làm rõ cách xử lý câu hỏi loại giường sau khi thấy điểm. Judge chấm lại 2,1,1,0,2,1,1,0. Chưa có nhãn tay độc lập của học viên, chưa chấm Judge toàn bộ 24 reply và chưa kiểm độc lập trên 8 ca mới. Các ô judge_score chưa chấm được để trống.

## Giới hạn
Codex đối chiếu dữ liệu nhưng không thể xác nhận đã có học viên chấm tay hoặc bạn cùng lớp soát chéo. Chưa kiểm đủ điểm reply và định dạng.

## Đối chiếu reply do Codex thực hiện
Codex chấm bổ sung toàn bộ 24 reply theo cách làm rõ sau khi xem Judge. Điểm nằm trong cột `codex_reply_score`, điểm định dạng trong `codex_format_score`, và pass tạm tính trong `codex_case_pass`. Các điểm này do AI đánh giá, không phải điểm Judge hay điểm tay của học viên. Với v1, A04 và A16 được 0 vì không hỏi giờ, A01/A05/A08/A12/A19/A20/A21 được 2, các ca còn lại được 1. Tất cả reply được đánh giá đạt định dạng 2. Tỷ lệ tạm tính 3/24, điểm reply trung bình 1.21/2.
