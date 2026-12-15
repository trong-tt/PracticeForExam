# Lịch sử thay đổi

## V5

- Thay xác thực công khai phía trình duyệt bằng Firebase Authentication Email/Password và email tổng hợp từ số điện thoại chuẩn hóa.
- Thêm allowlist Firestore do Firebase Admin SDK quản lý; tài khoản không được cấp quyền không thể đọc/ghi dữ liệu học tập.
- Giữ nguyên IndexedDB V4, nâng cấp thêm outbox đồng bộ bền vững và metadata; lưu câu trả lời cục bộ trước khi đồng bộ.
- Thêm Firebase Firestore đồng bộ theo phiên, giao dịch cập nhật thống kê theo chênh lệch để retry không cộng trùng.
- Thêm trạng thái đồng bộ, retry/offline queue, đọc dữ liệu dashboard từ cloud và bộ nhớ cache cục bộ.
- Thêm chuyển đổi V4 an toàn có bản JSON dự phòng cục bộ; hỗ trợ import/export schema V5 và tương thích import V4.
- Giữ tối đa 5 phiên gần đây mỗi môn, thống kê tích lũy độc lập.
- Thêm Firestore Security Rules từ chối mặc định, công cụ Admin tạo/vô hiệu hóa/reset/liệt kê tài khoản.
- Bổ sung hướng dẫn Spark, Firebase setup, vận hành an toàn và giới hạn chi phí.

## V4 (nền tảng được giữ lại)

- Năm môn học, các chế độ luyện, giải thích, lịch sử 5 phiên/môn, thống kê tích lũy, dashboard, JSON import/export và IndexedDB.
