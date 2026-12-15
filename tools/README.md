# Công cụ quản trị tài khoản

Chỉ chạy trên máy quản trị; không đưa Firebase Admin SDK vào trình duyệt/GitHub Pages. Cài dependency trong thư mục tools, đăng nhập Application Default Credentials bằng tài khoản có quyền Firebase Auth và Firestore, rồi đặt GOOGLE_CLOUD_PROJECT và PFE_AUTH_DOMAIN giống cấu hình ứng dụng. Hướng dẫn chi tiết và ví dụ lệnh ở README gốc.

UID Auth là định danh ổn định theo SHA-256 của số điện thoại đã chuẩn hóa; email nội bộ cũng dùng SHA-256(phone) + @PFE_AUTH_DOMAIN. Tài khoản gia đình có thể chứa nhiều Student ID trong danh sách do Admin quản lý, mỗi hồ sơ là document riêng. Số điện thoại không ghi vào Firestore. Mã tự sinh dùng randomBytes 24 bytes; script không ghi mật khẩu vào database. Lệnh create in access code một lần để chuyển riêng. Bảo vệ shell history nếu truyền mã tùy chọn trên command line.

Lệnh: create --student-id ID --phone PHONE [--code CODE] [--name NAME]; disable --student-id ID --phone PHONE; reset-access --student-id ID --phone PHONE [--code CODE]; list. Nhiều hồ sơ có thể dùng chung số điện thoại và mã gia đình. Thêm hồ sơ cho tài khoản hiện có đặt mã truy cập chung mới. Disable profile cập nhật status do Rules kiểm tra; khi mọi profile bị vô hiệu hóa, Auth và tài khoản gia đình cũng bị khóa.
