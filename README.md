# Kệ sách Mầm

## Chạy trên máy

Dùng Node.js 20 và pnpm 9.12.3. Máy cần kết nối mạng để tải nội dung từ Firestore.

```sh
nvm use
npm install -g pnpm@9.12.3
pnpm install --frozen-lockfile
pnpm dev
```

Mở địa chỉ hiện trong terminal, mặc định là [http://127.0.0.1:8088](http://127.0.0.1:8088).

Nếu Mầm đã chạy, lệnh sẽ in lại địa chỉ hiện tại và kết thúc. Nếu ứng dụng khác chiếm cổng 8088, Mầm sẽ thử lần lượt đến cổng 8097. Mỗi cổng có tủ sách riêng trong trình duyệt. Để khởi động lại, nhấn `Ctrl+C` ở terminal đang chạy máy chủ rồi chạy lại lệnh.

Máy chủ chỉ lắng nghe trên máy này. Lúc khởi động, máy chủ đọc danh mục từ Firestore và giữ trong bộ nhớ. Khởi động lại để tải thay đổi trên Firestore. Trang web cần máy chủ cung cấp `/catalog.json`. Mở trực tiếp `dist/index.html` hoặc chỉ đăng thư mục `dist` lên hosting tĩnh sẽ thiếu dữ liệu.

## Triển khai trên Vercel

`vercel.json` đặt thư mục đầu ra là `dist` và chuyển yêu cầu `/catalog.json` đến hàm `api/catalog.js`. Cả Vercel và máy chủ nội bộ đều đọc Firestore qua REST. Độc giả mở thư viện trực tiếp. Máy chủ không cần khoá tài khoản dịch vụ, mật khẩu hay Firebase CLI. Vercel có thể lưu danh mục trong bộ nhớ đệm để giảm số lần đọc.

Quy tắc trong `firestore.rules` cho phép lấy danh mục của phiên bản đã chỉ định, đọc các bài trong `books` và lấy đúng tệp `reader.json`. Các yêu cầu ghi từ ứng dụng khách và đọc bản sao lưu đều bị từ chối. Khi đổi phiên bản, cập nhật cả `scripts/firestore.cjs` và `firestore.rules`, sau đó triển khai rules trước khi phát hành ứng dụng.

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
