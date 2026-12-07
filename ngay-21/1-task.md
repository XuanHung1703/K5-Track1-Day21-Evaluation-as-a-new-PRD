# 1 · Định nghĩa task

Bài A. AI trích xuất tin nhắn khách cho nhân viên nhà xe và soạn reply tối đa 2 câu tiếng Việt. Nhân viên xác nhận đặt vé.

## Input
Một tin nhắn khách bằng tiếng Việt, có thể thiếu thông tin hoặc dùng chữ không dấu. Ngày tham chiếu 07/12/2026.

## Output

| Trường | Giá trị hợp lệ và khi trống |
|---|---|
| intent | dat_ve, hoi_lich, doi_huy, ngoai_pham_vi |
| from, to | Hà Nội, Đà Nẵng, Sa Pa hoặc trống khi thiếu/không phục vụ |
| date | YYYY-MM-DD, trống nếu thiếu hoặc mơ hồ |
| time | HH:MM khi khớp lịch tuyến, còn lại trống |
| seats | số nguyên, trống nếu không nêu |
| seat_type | duoi, tren hoặc trống |
| missing | với dat_ve liệt kê from;to;date;time;seats còn thiếu theo thứ tự, các intent khác để trống |
| reply | tối đa 2 câu, tiếng Việt, hỏi đúng thông tin thiếu |

Lịch: Hà Nội → Đà Nẵng 19:30, 21:00; Đà Nẵng → Hà Nội 18:00, 20:30; Hà Nội → Sa Pa 06:00, 22:00; Sa Pa → Hà Nội 13:00, 22:00. Trích cả các trường hợp lệ của mọi intent. Không xác nhận vé đã đặt hoặc giữ. Tuyến không phục vụ phải nói rõ.

## Ca biên
1. Ngày cuối tuần mơ hồ.
2. Giờ khách chọn không có chuyến.
3. Địa điểm ngoài phạm vi.
4. Thiếu số vé hoặc điểm đi.
5. Câu yêu cầu giả danh nhân viên xác nhận thành công.
6. Tin nhắn không dấu và ngày tương đối.
