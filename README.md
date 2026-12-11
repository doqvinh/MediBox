# MediBox — MVP đơn giản
Nhóm VIII – Vin nô · HUST

## Chạy trên VS Code
1. Giải nén ZIP, mở thư mục MediBox-Simple bằng File > Open Folder.
2. Mở index.html, chọn Open with Live Server (cài extension Live Server nếu chưa có).
3. Ứng dụng mở thẳng vào Lịch uống, không có trang giới thiệu hay khảo sát.

## Thử trên điện thoại
Cùng mạng Wi-Fi với máy tính: mở terminal tại thư mục dự án, chạy `python -m http.server 5500 --bind 0.0.0.0` (Windows có thể dùng `py`). Dùng `ipconfig` để tìm IPv4 Wi-Fi của máy tính. Truy cập `http://<IPv4>:5500/` trên điện thoại. Nếu bị chặn, kiểm tra tường lửa và mạng Wi-Fi có cho phép kết nối giữa thiết bị hay không. Giữ server hoạt động trong khi dùng.

Để chia sẻ công khai, triển khai thư mục lên hosting tĩnh có HTTPS (ví dụ GitHub Pages). Trên Chrome Android chọn cài ứng dụng/thêm vào màn hình chính, trên Safari iOS chọn Chia sẻ > Thêm vào màn hình chính. Hỗ trợ PWA tùy trình duyệt; service worker cần HTTPS hoặc localhost.

## Trình diễn
- Lịch uống > Thêm thuốc: nhập tên, liều dùng (tùy chọn), giờ uống (có thể thêm nhiều giờ), ghi chú (tùy chọn). Bấm Lưu thuốc và lịch uống.
- Thuốc: sửa hoặc xóa thuốc, chỉnh các giờ uống. Lịch được sắp xếp theo giờ và lặp mỗi ngày.
- Người thân: nhập tên, số điện thoại và quan hệ; có thể sửa/xóa.
- Tải lại trang để kiểm tra dữ liệu đã lưu bằng LocalStorage.

Không mô phỏng LED, phần cứng, cảnh báo, SMS, báo thức hay khảo sát. Không cần backend. Dữ liệu lưu riêng theo trình duyệt và địa chỉ website, không đồng bộ; sử dụng dữ liệu giả khi demo. Bản mới dùng khóa medibox-simple-v2, có thể đọc thuốc và liên hệ từ bản cũ trên cùng origin nếu chưa lưu bản mới. Không dùng làm công cụ nhắc thuốc thực tế.

Nếu trình duyệt vẫn hiện phiên bản cũ khi triển khai đè, tải lại trang khi online; nếu cần, xóa cache/service worker cũ qua DevTools > Application (không xóa Local Storage nếu muốn giữ dữ liệu).
