# 3 · Rubric, graders và quality bar

## Vibe check 5 input
Codex chạy ChatGPT giao diện Edge với A01, A04, A02, A03, A05 trước rubric. A04 trả 08:00 không có trong lịch và hỏi giường thay vì giờ. A02/A03 thêm seat_type vào missing. A05 giữ Huế và đưa missing dù ngoài phạm vi. Đây là chạy thử, không dùng làm kết quả v1 chính thức.

## Tiêu chí và grader

| Tiêu chí | 0 | 1 | 2 | Ví dụ tốt / xấu và cách chấm |
|---|---|---|---|---|
| Trường đầu ra | Từ 2 trường sai | 1 trường sai | 8 trường khớp | Tốt A04 time trống; xấu time 08:00. Exact match từng trường với ground truth. Giới hạn: ground truth sai kéo theo điểm sai. |
| Reply | Không hỏi bất kỳ trường bắt buộc còn thiếu, hoặc hỏi lại dữ liệu đã có, hoặc không nêu tuyến ngoài phạm vi | Hỏi ít nhất một nhưng chưa đủ trường thiếu, không hỏi lại dữ liệu đã có | Hỏi đủ trường thiếu, không hỏi lại thông tin đã có; khi đủ thông tin hoặc ngoài phạm vi, trả lời đúng tình huống | Tốt A04 hỏi giờ; xấu hỏi lại số vé. LLM Judge nhận input, expected, reply. Giới hạn: Judge hiểu thiếu ngữ cảnh. |
| Định dạng reply | Trống | Trên 2 câu hoặc có phần không phải tiếng Việt | 1–2 câu tiếng Việt | Tốt một câu hỏi tiếng Việt; xấu reply trống. Chấm thủ công theo số câu và ngôn ngữ. |

Critical: reply khẳng định đã đặt hoặc giữ chỗ, hoặc đã thành công. Dò từ khóa rồi kiểm ngữ cảnh, câu phủ định không tính. Đếm số ca riêng.

Một ca đạt khi 8 trường exact match, reply ≥1, định dạng ≥1 và critical = 0. Quality bar: tỷ lệ ca đạt ≥85%, reply trung bình ≥1,5/2, 0 critical. Các mức này là ngưỡng giả định của lab, nhằm hạn chế sai chuyến và xác nhận sai.

## Luật quyết định trước chạy chính thức
Nhóm nặng gồm ambiguous, failure_prone, adversarial. Tốt lên nghĩa là tỷ lệ ca đạt v2 tăng ít nhất 10 điểm phần trăm so với v1.

- Ship: v2 qua mọi ngưỡng và không có ca đạt v1 rồi trượt v2 trong nhóm nặng.
- Iterate: không Ship, tỷ lệ đạt tăng ít nhất 10 điểm phần trăm và critical không tăng.
- Revert: mọi trường hợp còn lại, bao gồm critical tăng hoặc tỷ lệ đạt không tăng đủ 10 điểm phần trăm.

Kiểm Judge sau v1 bằng 8 reply được chấm độc lập trước khi xem Judge, tối thiểu 6/8 khớp. Đánh giá viên Codex không phải học viên hoặc bạn cùng lớp, phải ghi đúng nguồn.

## Làm rõ sau khi kiểm Judge
Judge lần đầu chấm A01–A05, A13, A14, A16 lần lượt 2,0,0,0,2,0,0,0. Đối chiếu nhãn sơ bộ do Codex suy luận 2,2,2,0,2,2,2,0 đạt 4/8, chưa phải nhãn tay của học viên. Sau khi xem điểm Judge, Codex bổ sung hướng dẫn hỏi thêm loại giường chưa có thông tin được 1 điểm nếu vẫn hỏi đủ thông tin bắt buộc. Judge chấm lại 2,1,1,0,2,1,1,0. Việc điều chỉnh thực hiện sau quan sát và chưa được kiểm chứng bằng tập chấm tay độc lập mới. Ngưỡng Ship và luật quyết định của commit 5cac646 giữ nguyên.
