# Practice Grade 3 V5

Ứng dụng ôn tập tĩnh cho học sinh lớp 3. GitHub Pages tiếp tục phục vụ giao diện và bộ câu hỏi; IndexedDB là bản lưu cục bộ chính; Firebase Authentication và Cloud Firestore Standard đồng bộ kết quả giữa các thiết bị. Không có máy chủ riêng, SMS, Cloud Functions hoặc Cloud Storage.

## Kế hoạch kỹ thuật và nguyên tắc

- Giữ nguyên năm bộ câu hỏi, ID câu hỏi, hình ảnh, lời giải và các chế độ luyện tập.
- Firebase Email/Password dùng email tổng hợp nội bộ (SHA-256 của số điện thoại đã chuẩn hóa; cùng một tài khoản gia đình có thể chứa nhiều Student ID) và mã truy cập làm mật khẩu. Đây là đăng nhập bằng mật khẩu, không chứng minh quyền sở hữu số điện thoại.
- UID Firebase được tạo ổn định từ số điện thoại đã chuẩn hóa. Tài liệu users/{uid} do Admin SDK ánh xạ tài khoản gia đình tới nhiều Student ID; mỗi hồ sơ học sinh có document và quyền riêng. Tự đăng ký trong Firebase Console không đủ để truy cập dữ liệu.
- IndexedDB vẫn lưu ngay từng câu. Outbox bền vững giữ bản chụp phiên cho đến khi giao dịch Firestore thành công.
- Mỗi phiên là một tài liệu; thống kê là một tài liệu cho mỗi câu đã làm. Giao dịch Firestore so sánh phiên cũ/mới và chỉ áp dụng chênh lệch câu trả lời. ID phiên ổn định làm cho retry không cộng lặp; các bản chụp đồng thời của cùng phiên hợp nhất đáp án theo chỉ số, lấy mốc trả lời mới hơn và ưu tiên trạng thái hoàn tất.
- Lịch sử gần đây tối đa năm phiên/môn; thống kê không bị xóa theo phiên. Dọn lịch sử phía client sau khi đồng bộ, không dùng TTL hoặc Cloud Functions.
- Khi thiếu cấu hình Firebase, giao diện không crash nhưng không có đăng nhập cục bộ giả lập. Tài khoản đã xác thực trước đó có thể tiếp tục dữ liệu cục bộ ngoại tuyến khi Firebase Auth và IndexedDB còn phiên/tài khoản đã lưu.

Rủi ro/giới hạn cần lưu ý: quy tắc retention do client thực hiện nên hai thiết bị đồng bộ cùng lúc có thể tạm thời để lại hơn năm phiên cho đến lần đồng bộ kế tiếp. Firebase Security Rules chỉ giới hạn người truy cập và cấu trúc, không thể làm điểm số do trình duyệt tạo ra thành dữ liệu chống sửa đổi. Thay đổi số điện thoại gia đình cần quy trình chuyển định danh do quản trị viên thực hiện; công cụ hiện tại không tự chuyển UID. Hãy sao lưu trước mọi lần chuyển đổi.

## Thiết lập Firebase miễn phí

1. Tạo project Firebase mới và **giữ gói Spark (miễn phí)**. Không liên kết tài khoản thanh toán, không nâng cấp Blaze. Không bật dịch vụ trả phí.
2. Authentication → Sign-in method → bật **Email/Password** (không bật Phone/SMS). Không cần bật xác minh email.
3. Tạo Cloud Firestore ở **Standard edition**. Chọn vùng gần học sinh, phù hợp yêu cầu lưu trữ dữ liệu của gia đình; vị trí cơ sở dữ liệu không đổi được sau khi tạo. Chọn vị trí trước khi khởi tạo.
4. Project settings → Your apps → đăng ký ứng dụng Web. Sao chép cấu hình web công khai vào js/firebase/firebase-config.example.js, điền vào js/firebase/firebase-config.js. Firebase web config là thông tin công khai, có thể commit; không đặt khóa quản trị ở đây. Đặt syntheticEmailDomain thành cùng một tên miền tổng hợp tùy chọn, ví dụ families.practiceforexam.invalid. Không dùng tên miền đó để nhận email.
5. Đưa firestore.rules lên Console → Firestore Database → Rules, hoặc từ máy quản trị đã cấu hình Firebase CLI chạy firebase deploy --only firestore:rules --project PROJECT_ID. **Không** triển khai chế độ test. firebase.json không khai báo Hosting, nên lệnh này chỉ triển khai Rules và indexes.
6. Authentication → Settings → Authorized domains, đảm bảo tên miền GitHub Pages và localhost có trong danh sách. Dùng HTTPS hoặc localhost (Web Crypto cần secure context).

### Hạn mức và chi phí

Theo [tài liệu hạn mức Firestore chính thức](https://firebase.google.com/docs/firestore/quotas) (đã đối chiếu ngày 14-12-2026; trang ghi cập nhật 10-12-2026), free quota hiện nêu: **1 GiB dữ liệu lưu, 50.000 document reads/ngày, 20.000 document writes/ngày, 20.000 document deletes/ngày, 10 GiB outbound transfer/tháng**. Các mức này có thể thay đổi; kiểm tra lại tài liệu và Console trước khi phát hành. Gói miễn phí không phải cam kết rằng mọi dự án/mọi vùng luôn có cùng hạn mức. Một số tính năng/hoạt động Firestore không có free usage. Batch giảm số chuyến mạng, **không** giảm số document operations được tính.

Ước tính kế hoạch (không phải bảo đảm hay số đo thực tế): giả định mỗi học sinh hoạt động một ngày làm một phiên 20 câu, đồng bộ mỗi 5 câu, mỗi câu trong phiên là câu hỏi khác nhau, và phụ huynh mở dashboard tất cả môn một lần; mỗi lần sync 5 câu dùng tối đa 5 reads/writes cho stat docs, một session read/write và một summary read/write; bốn batch cho khoảng 28 reads + 28 writes. Dashboard cả 5 môn đọc tối đa 25 session docs + 5 summary docs + khoảng 10 document reads do Rules kiểm tra quyền. Cộng tối đa 6 session reads cho truy vấn retention khi lịch sử đã đủ 5 phiên và tối đa một delete khi tạo phiên mới; kế hoạch bảo thủ là khoảng 74 reads, 28 writes và 1 delete/học sinh/ngày.

| Học sinh hoạt động/ngày | Ước tính reads/ngày | Ước tính writes/ngày | Ước tính deletes/ngày |
|---:|---:|---:|---:|
| 50 | 3.700 | 1.400 | ≤ 50 |
| 100 | 7.400 | 2.800 | ≤ 100 |
| 200 | 14.800 | 5.600 | ≤ 200 |

Tần suất dashboard nhiều lần, dữ liệu thống kê lớn hơn, retries, phiên dài, nhiều câu trùng, nhiều thiết bị hoặc nhiều phiên/ngày làm mức tiêu thụ tăng. Mỗi Firestore transaction đọc/ghi từng document; Security Rules có thể phát sinh thêm lượt đọc tài liệu quyền. Dashboard không bật listener/polling. Theo dõi Usage trong Firebase Console định kỳ. Khi gần/chạm hạn mức, ngừng đồng bộ hoặc để ứng dụng tự giữ dữ liệu cục bộ và chờ ngày kế tiếp; **không nâng cấp Blaze và không bật billing**. Hạn mức hết không được xử lý bằng cách xóa outbox.

## Quản trị tài khoản (chỉ chạy trên máy quản trị)

Không có màn hình đăng ký công khai. Trên máy quản trị, cài Node.js LTS và Google Cloud CLI. Cấp quyền Application Default Credentials cho đúng project bằng tài khoản quản trị có quyền Firebase Authentication và Firestore:

~~~powershell
gcloud auth application-default login
$env:GOOGLE_CLOUD_PROJECT = "YOUR_PROJECT_ID"
$env:PFE_AUTH_DOMAIN = "families.practiceforexam.invalid"
cd tools
npm install
~~~

Không tải service-account JSON vào repository. Nếu tổ chức yêu cầu service account, giữ file ngoài workspace, giới hạn quyền tối thiểu và bảo vệ bản sao; không commit khóa.

~~~powershell
node account-admin.mjs create --student-id STUDENT_001 --phone 09xxxxxxxx --name "Tên hiển thị"
node account-admin.mjs create --student-id STUDENT_002 --phone 09xxxxxxxx --code "ma-rieng-8-ky-tu" --name "Tên hiển thị"
node account-admin.mjs disable --student-id STUDENT_001 --phone 09xxxxxxxx
node account-admin.mjs reset-access --student-id STUDENT_001 --phone 09xxxxxxxx
node account-admin.mjs reset-access --student-id STUDENT_001 --phone 09xxxxxxxx --code "ma-moi-8-ky-tu"
node account-admin.mjs list
~~~

Một phụ huynh dùng một mã truy cập cho tài khoản gia đình và có thể mở nhiều hồ sơ học sinh sau đăng nhập. Khi thêm học sinh cho gia đình hiện có, công cụ cập nhật mã truy cập chung; hãy gửi mã mới cho gia đình. Reset mã cần số điện thoại; UID gia đình và lịch sử từng Student ID vẫn giữ nguyên. Mã tự sinh mạnh sẽ in **một lần** để quản trị viên chuyển riêng cho gia đình. Không lưu mã trong file, chat công khai hoặc Git. Mã tùy chọn truyền trên dòng lệnh có thể lưu trong shell history; cân nhắc tạo mã ngẫu nhiên rồi gửi riêng. disable vô hiệu hóa hồ sơ trong Firestore và khóa Firebase Auth khi gia đình không còn hồ sơ hoạt động; reset-access bật lại hồ sơ. list không in số điện thoại hoặc mật khẩu. Một UID gia đình ánh xạ nhiều Student ID; không tự sửa danh sách/profile cấp quyền bằng client.

## Chạy và phát hành

Chạy web server tĩnh tại thư mục gốc, ví dụ py -m http.server 8080, rồi mở http://localhost:8080. Bộ câu hỏi vẫn tải từ các file hiện hành. Để phát hành, commit nội dung website và Rules đã xem xét lên nhánh GitHub Pages. Không commit khóa Admin SDK, số điện thoại hoặc mã truy cập; .gitignore đã loại các tệp khóa/secret phổ biến. Firebase web config không phải secret. Không tự động triển khai Firebase hoặc production.

## Đồng bộ, chế độ offline và dữ liệu

- Lưu câu trả lời vào IndexedDB trước; sau mỗi 5 câu (đổi được bằng syncEveryAnswers), khi kết thúc/dừng phiên, khi online trở lại, hoặc nút Đồng bộ sẽ thử gửi.
- Mỗi bản chụp phiên thay thế bản chụp cũ trong outbox; không phải mỗi câu tạo một Firestore document. Nếu mất mạng hoặc Firestore lỗi, retry exponential backoff; dữ liệu chờ không bị xóa.
- Parent mode là dashboard trong cùng tài khoản. Chuyển chế độ giao diện không phải ranh giới bảo mật. Dashboard lấy dữ liệu khi mở/chọn môn/nút làm mới; có cache IndexedDB.
- Trước chuyển đổi V4, ứng dụng ghi bản JSON dự phòng vào IndexedDB và tự tải file V4 xuống lần đầu trước khi upload; giữ dữ liệu nguồn và chỉ đặt dấu hoàn thành sau khi ghi xong. Có thể xuất thêm JSON từ dashboard trước khi phát hành. Nếu migration lỗi, đăng nhập lại khi mạng ổn định để thử lại.
- Export mới mang schemaVersion 5, hỗ trợ nhập bản V4/V5 cùng Student ID đã xác thực. Nhập thay thế dữ liệu cục bộ sau xác nhận. Sao lưu JSON ở nơi riêng tư; file chứa lịch sử học tập.
- Xóa dữ liệu trình duyệt sẽ xóa bản cục bộ và outbox. Giữ JSON dự phòng trước khi xóa trình duyệt/đổi máy.

### Kiểm thử tự động Rules (Firebase Emulator Suite)

Trong môi trường có Node.js: chạy npm install trong thư mục tests; sau đó từ gốc repository chạy firebase emulators:exec --only firestore --project practiceforexam-rules-test "cd tests && npm run test:rules". Test xác nhận unauthenticated/UID khác/disabled bị từ chối, dữ liệu của chính UID được ghi, tài liệu quyền không thể sửa và cấu trúc sai bị từ chối. Cần cài Firebase CLI riêng trên máy kiểm thử. Bộ test chưa được thực thi trong workspace này vì Node.js không có sẵn.

### Kiểm tra thủ công trước phát hành

- Tạo tài khoản test bằng công cụ Admin; thử mã đúng/sai, số sai định dạng, logout, ghi nhớ, đổi tài khoản, disabled account và tài khoản Auth chưa có users/{uid}.
- Thử đủ 5 môn, mọi chế độ cũ, giải thích câu sai, đánh giá tự luận, dừng phiên, giới hạn 5 phiên và thống kê sau khi phiên cũ bị loại.
- Thử laptop → điện thoại, offline giữa phiên, refresh/đóng trình duyệt khi còn pending, bật mạng lại, retry lỗi/quota, sync lặp và hai thiết bị cùng cập nhật.
- Với Emulator Suite hoặc project test riêng: kiểm tra unauthenticated, user khác UID, sửa users/{uid}, truy cập tài khoản disabled và cấu trúc document sai. Không dùng dữ liệu học sinh thật khi thử.
- Test số liệu quota bằng usage dashboard; bảng ở trên chỉ là ước tính kế hoạch.

### Xử lý sự cố

- “Chưa cấu hình Firebase”: kiểm tra firebase-config.js, SDK CDN và cấu hình app/domain.
- “Tài khoản chưa được cấp quyền”: tạo tài khoản qua Admin SDK; chỉ có Auth user là chưa đủ.
- permission-denied: triển khai Rules production, kiểm tra users/{uid}.status, activeStudentIds và hồ sơ Student ID và đăng nhập đúng tài khoản.
- Lỗi mạng/hạn mức: tiếp tục học; outbox còn trên thiết bị. Không xóa dữ liệu chờ, không đổi sang test rules, không bật billing.
- Không thấy kết quả máy khác: bấm Làm mới dữ liệu, kiểm tra cùng tài khoản và trạng thái Đồng bộ trên máy học.

## Bảo mật và tính toàn vẹn

Số điện thoại không có trong mã nguồn hay tài liệu Firestore; email tổng hợp trong Firebase Auth là SHA-256(phone) và vẫn có thể bị dò đoán từ không gian số điện thoại, vì vậy đây không phải ẩn danh mạnh. Firebase config web là công khai. Không lưu plaintext access code ngoài thời gian xử lý đăng nhập; Firebase Authentication quản lý mật khẩu. Rules chỉ cho UID được cấp quyền đọc/ghi dữ liệu của chính UID đó; người dùng không thể sửa Student ID/status. Đăng nhập không xác minh quyền sở hữu số điện thoại. Điểm số do JavaScript phía người dùng tính có thể bị chỉnh sửa bằng công cụ trình duyệt, không phải chứng cứ chống gian lận.

Không có server-side retention: client quản trị lịch sử, do vậy thiết bị cố ý sửa dữ liệu có thể làm lệch số liệu hoặc giữ quá 5 phiên. Cumulative stats độc lập với lịch sử gần đây và không bị xóa theo phiên. Firestore document chứa câu trả lời ngắn và ID ổn định, không chứa ảnh/audio/nội dung câu hỏi/lời giải.

## Mô hình Firestore

~~~text
users/{uid}                                      # Admin allowlist, status, studentIds/activeStudentIds
users/{uid}/students/{studentId}/subjects/{subjectId}/sessions/{id}  # Tối đa 5 gần đây/môn
users/{uid}/students/{studentId}/subjects/{subjectId}/statistics/{questionId}  # Một stat/question
users/{uid}/students/{studentId}/subjects/{subjectId}/statistics/summary # Summary stats cho dashboard
users/{uid}/students/{studentId}/metadata/v4-migration
~~~

Tài liệu users/{uid} và users/{uid}/students/{studentId} chỉ Admin SDK được ghi. Summary stats trong mỗi môn gom các thống kê câu hỏi để dashboard tải ít documents thay vì query toàn bộ stats. Session lưu ID phiên/môn, mode, mốc thời gian, số câu, điểm, trạng thái, version bộ câu hỏi và mảng đáp án gồm question ID/answer/correctness/time. Stats giữ attempts/correct/incorrect/answer/result/time. Security Rules mặc định từ chối mọi đường dẫn khác.

## Cấu hình Console cần làm thủ công

Tạo Firebase project Spark, Email/Password Authentication, Firestore Standard và location; cấu hình web app và domain GitHub Pages; đặt config web cục bộ; tạo quyền ADC cho quản trị viên; tạo tài khoản bằng script; triển khai Rules đã kiểm tra; cấu hình GitHub Pages; kiểm tra usage. Không deploy từ agent và không bật billing.