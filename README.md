# Kệ sách Mầm

## Chạy trên máy

Dùng Node.js 20, pnpm 9.12.3 và Firebase CLI cài qua npm. Dự án đã được kiểm tra với Node.js 20.18.0 và Firebase CLI 14.24.0. Máy chủ dùng các mô-đun đăng nhập của CLI nên cần kiểm tra lại nếu nâng cấp CLI.

```sh
nvm use
npm install -g pnpm@9.12.3 firebase-tools@14.24.0
pnpm install --frozen-lockfile
firebase login
pnpm dev
```

Mở địa chỉ hiện trong terminal, mặc định là [http://127.0.0.1:8088](http://127.0.0.1:8088). Tài khoản đăng nhập cần quyền đọc Firestore của dự án `ke-sach-c1d95`. Nếu đã cài đặt và đăng nhập, chỉ cần chạy `nvm use` và `pnpm dev`.

Nếu Mầm đã chạy, lệnh sẽ in lại địa chỉ hiện tại và kết thúc. Nếu ứng dụng khác chiếm cổng 8088, Mầm sẽ thử lần lượt đến cổng 8097. Mỗi cổng có tủ sách riêng trong trình duyệt. Để khởi động lại, nhấn `Ctrl+C` ở terminal đang chạy máy chủ rồi chạy lại lệnh.

Máy chủ chỉ lắng nghe trên máy này. Lúc khởi động, máy chủ đọc danh mục từ Firestore và giữ trong bộ nhớ. Khởi động lại để tải thay đổi trên Firestore. Trang web cần máy chủ cung cấp `/catalog.json`. Mở trực tiếp `dist/index.html` hoặc chỉ đăng thư mục `dist` lên hosting tĩnh sẽ thiếu dữ liệu.

## Triển khai trên Vercel

`vercel.json` đặt thư mục đầu ra là `dist` và chuyển yêu cầu `/catalog.json` đến hàm `api/catalog.js`. Mật khẩu bảo vệ danh mục và nội dung bài. Ảnh trong `dist/art` vẫn được phục vụ công khai. Máy chủ chạy bằng `pnpm dev` tiếp tục dùng Firebase CLI trên máy.

1. Dùng tài khoản dịch vụ riêng của dự án `ke-sach-c1d95` với [quyền đọc Cloud Datastore Viewer](https://docs.cloud.google.com/firestore/native/docs/security/iam) (`roles/datastore.viewer`). Tài khoản này có thể đọc các tài liệu trong cơ sở dữ liệu. API chỉ truy vấn danh mục và dữ liệu bổ sung đã định sẵn.
2. Trong **Settings → Environment Variables** của dự án Vercel, thêm hai [biến bí mật](https://vercel.com/docs/environment-variables/sensitive-environment-variables) cho Production. Đặt `LIBRARY_PASSWORD` thành mật khẩu riêng, dài và ngẫu nhiên. Đặt `FIREBASE_SERVICE_ACCOUNT_JSON` thành toàn bộ JSON khoá của tài khoản dịch vụ, giữ nguyên các ký tự xuống dòng đã mã hoá trong trường `private_key`. Giữ cả hai giá trị ngoài Git và mã trình duyệt.
3. Redeploy sau khi lưu hoặc thay đổi biến. Chỉ cấu hình Preview nếu muốn dùng bản xem trước với mã nguồn đáng tin cậy. Mở trang, nhập mật khẩu và kiểm tra một bài đọc.

Khi thiếu biến, API trả về `503`. Khi chưa nhập hoặc nhập sai mật khẩu, API trả về `401`. Lỗi đọc Firestore trả về `502`. Máy chủ kiểm tra mật khẩu mỗi lần yêu cầu và giữ danh mục trong bộ nhớ tối đa 5 phút mỗi phiên bản hàm. Ứng dụng yêu cầu nhập lại mật khẩu khi tải lại trang.

## Dữ liệu

- Danh mục nằm ở `catalogs/9126ed4411927ee6b034` trong Cloud Firestore mặc định. Mỗi tài liệu trong bộ sưu tập con `books` là một bài.
- `libraryArchives/9126ed4411927ee6b034/files/reader.json` chứa câu đố, sách nổi bật, thứ tự bài, thứ tự chủ đề và độ dài bài cũ phục vụ chuyển đổi tiến độ đọc. Giữ tài liệu này để ứng dụng hoạt động.
- Các tài liệu còn lại trong `libraryArchives/9126ed4411927ee6b034/files` lưu bản gốc của dữ liệu, các bản JSON và tài liệu minh hoạ. Các trường `path`, `sha256`, `data` lần lượt lưu đường dẫn cũ, mã kiểm tra và nội dung dạng byte.
- Ảnh và âm thanh vẫn nằm trên máy. Tủ sách, lịch sử và tuỳ chọn đọc dùng kho lưu trữ của trình duyệt tại địa chỉ đang mở.

Chạy `pnpm test` để kiểm tra trực tiếp dữ liệu Firestore, liên kết ảnh, thứ tự bài và chuyển đổi tủ sách. `pnpm build` chỉ đóng gói giao diện. Mỗi lần khởi động hoặc kiểm tra cần đọc 339 tài liệu bài, một tài liệu danh mục và một tài liệu bổ sung.

## Mã nguồn trong Git

- `src/` chứa các thành phần React. `scripts/` chứa máy chủ nội bộ và mã đọc Firestore.
- `dist/` chứa HTML, CSS, JavaScript viết tay, hình minh hoạ, font và giấy phép font. Chạy `pnpm build` để tạo lại `dist/library.js` sau khi tải mã nguồn.
- Khi thay đổi thư viện phụ thuộc, cập nhật `package.json` và `pnpm-lock.yaml` cùng nhau.
- Giữ thông tin đăng nhập, bản sao dữ liệu, ảnh chụp màn hình, ghi âm và ghi chú minh hoạ ngoài Git.
