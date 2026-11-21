# Thiết kế Database – Sheepop (Multivendor E-commerce)

Database: **MongoDB** (NoSQL, dùng collections). Tên DB: `sheepop`.

Quy ước chung:
- Mọi collection đều có `_id` (ObjectId), `createdAt`, `updatedAt` (Date). Nếu dùng Mongoose: `{ timestamps: true }`.
- Xóa mềm: `deleted: Boolean` + `deletedAt: Date` (dùng cho collection quan trọng như products, users, stores).
- Tiền tệ lưu dạng **số nguyên VNĐ** (Number), không dùng số thực.
- `ref` = tham chiếu tới `_id` của collection khác.
- Dữ liệu cần "chụp lại" tại thời điểm mua (tên, giá, ảnh) thì **sao chép** vào đơn hàng (snapshot), vì sản phẩm có thể đổi giá/xóa sau này.

---

## 1. Sơ đồ quan hệ

```
users ──1:1── stores (seller)            users ──1:N── addresses
users ──1:1── carts                      users ──1:N── wishlists
users ──1:N── orders (người mua)         stores ──1:N── products
stores ──1:N── sub_orders (đơn con)      categories ──1:N── products
orders ──1:N── sub_orders                orders ──1:N── payments
users ──1:N── notifications              sub_orders ──1:N── items (nhúng)
products ──1:N── reviews                 vouchers ──1:N── voucher_usages
stores ──1:N── payouts                   users ──N:M── stores (store_follows)
sub_orders ──1:N── return_requests       users ──1:N── reports (báo cáo vi phạm)
```

Luồng đơn hàng multivendor: một giỏ hàng có nhiều shop → khi thanh toán sinh **1 `orders`** (đơn tổng, thanh toán 1 lần) và **N `sub_orders`** (mỗi shop một đơn con, shop tự xác nhận và giao).

---

## 2. Danh sách collections

| # | Collection | Mục đích |
|---|-----------|----------|
| 1 | users | Tài khoản (buyer / seller / admin) |
| 2 | addresses | Sổ địa chỉ giao hàng |
| 3 | stores | Gian hàng của người bán |
| 4 | categories | Danh mục sản phẩm (có cấp cha–con) |
| 5 | products | Sản phẩm |
| 6 | carts | Giỏ hàng |
| 8 | orders | Đơn tổng của người mua |
| 9 | sub_orders | Đơn con theo từng gian hàng |
| 10 | payments | Giao dịch thanh toán |
| 11 | reviews | Đánh giá sản phẩm |
| 12 | vouchers | Mã giảm giá |
| 13 | voucher_usages | Lịch sử dùng voucher |
| 14 | payouts | Đối soát / rút tiền của shop |
| 15 | notifications | Thông báo |
| 16 | banners | Banner trang chủ (admin quản lý) |
| 17 | seller_applications | Hồ sơ đăng ký làm người bán |
| 18 | store_follows | Người dùng theo dõi gian hàng *(bổ sung)* |
| 19 | return_requests | Yêu cầu đổi trả / hoàn tiền *(bổ sung)* |
| 20 | reports | Báo cáo vi phạm sản phẩm / shop / đánh giá *(bổ sung)* |

---

## 3. Chi tiết từng collection

### 3.1 `users`
| Thuộc tính | Kiểu | Ràng buộc / Ghi chú |
|---|---|---|
| _id | ObjectId (Tự sinh) | |
| fullName | String | bắt buộc, ≥ 2 ký tự |
| email | String | bắt buộc, **unique**, lowercase |
| phone | String | unique, sparse |
| passwordHash | String | bcrypt, `select: false` |
| avatar | String | URL ảnh |
| gender | String | `male` / `female` / `other` |
| dateOfBirth | Date | |
| role | String | `buyer` (mặc định) / `seller` / `admin` (khách chưa đăng nhập = guest, không lưu DB) |
| storeId | ObjectId | ref `stores`, có khi role = seller |
| status | String | `active` / `locked` / `pending` |
| emailVerified | Boolean | mặc định false |
| emailVerifyToken | String | |
| resetPasswordToken | String | |
| resetPasswordExpires | Date | |
| lastLoginAt | Date | |
| deleted / deletedAt | Boolean / Date | xóa mềm |
| createdAt, updatedAt | Date | timestamps |

Index: `email` (unique), `phone` (unique, sparse), `role`.

### 3.2 `addresses`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| userId | ObjectId | ref `users`, index |
| receiverName | String | bắt buộc |
| receiverPhone | String | bắt buộc |
| province | String | Tỉnh / Thành phố |
| district | String | Quận / Huyện |
| ward | String | Phường / Xã |
| street | String | Số nhà, tên đường |
| label | String | `home` / `office` / `other` |
| isDefault | Boolean | mỗi user chỉ 1 địa chỉ mặc định |
| createdAt, updatedAt | Date | |

### 3.3 `stores`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| ownerId | ObjectId | ref `users`, **unique** (1 user – 1 shop) |
| name | String | bắt buộc, ≥ 3 ký tự |
| slug | String | **unique**, dùng cho URL `/store/tiem-gom-nho` |
| description | String | giới thiệu ngắn |
| logo | String | URL |
| banner | String | URL ảnh bìa |
| mainCategoryId | ObjectId | ref `categories` (ngành hàng chính) |
| shipFrom | String | nơi gửi hàng (tỉnh/thành) |
| contactPhone | String | |
| contactEmail | String | |
| status | String | `pending` / `active` / `suspended` / `closed` |
| commissionRate | Number | % hoa hồng sàn thu, vd 5 |
| stats.productCount | Number | số sản phẩm đang bán |
| stats.followerCount | Number | |
| stats.ratingAvg | Number | 0–5 |
| stats.ratingCount | Number | |
| stats.orderCount | Number | |
| stats.totalRevenue | Number | |
| bankAccount.bankName | String | dùng cho đối soát |
| bankAccount.accountNumber | String | |
| bankAccount.accountHolder | String | |
| verifiedAt | Date | ngày admin duyệt |
| deleted / deletedAt | Boolean / Date | |
| createdAt, updatedAt | Date | |

Index: `slug` (unique), `ownerId` (unique), `status`.

### 3.4 `categories`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| name | String | vd "Thời trang" |
| slug | String | **unique**, vd `thoi-trang` |
| parentId | ObjectId | ref `categories`, null = danh mục gốc |
| icon | String | class Font Awesome hoặc URL |
| image | String | |
| position | Number | thứ tự hiển thị |
| active | Boolean | |
| createdAt, updatedAt | Date | |

Danh mục mẫu: Thời trang, Điện tử, Nhà cửa, Làm đẹp, Thể thao, Mẹ & bé, Sách & văn phòng, Thực phẩm.

### 3.5 `products`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| storeId | ObjectId | ref `stores`, index |
| categoryId | ObjectId | ref `categories`, index |
| name | String | bắt buộc, tối đa 120 ký tự |
| slug | String | **unique** |
| description | String | mô tả dài |
| brand | String | |
| sku | String | mã quản lý của shop |
| images | [String] | tối đa 8 ảnh, ảnh đầu là ảnh bìa |
| price | Number | giá bán, ≥ 1000 |
| oldPrice | Number | giá gốc, phải > price nếu có |
| discountPercent | Number | tự tính từ price/oldPrice |
| stock | Number | tồn kho tổng, ≥ 0 |
| sold | Number | đã bán |
| variants | [Object] | xem bên dưới |
| attributes | [{ key, value }] | thông số kỹ thuật (bảng spec) |
| shipping.weight | Number | gram |
| shipping.length / width / height | Number | cm |
| shipping.methods | [String] | `standard` / `fast` |
| shipping.freeShip | Boolean | |
| ratingAvg | Number | 0–5 |
| ratingCount | Number | |
| viewCount | Number | |
| tags | [String] | phục vụ tìm kiếm |
| status | String | `draft` / `pending` / `active` / `hidden` / `banned` |
| rejectReason | String | lý do admin từ chối |
| deleted / deletedAt | Boolean / Date | |
| createdAt, updatedAt | Date | |

Cấu trúc `variants` (phân loại hàng, vd Màu sắc):
```json
[
  { "_id": "...", "name": "Gỗ sồi",    "sku": "DEN-SOI",  "price": 259000, "stock": 20, "image": "url" },
  { "_id": "...", "name": "Gỗ óc chó", "sku": "DEN-OCCHO","price": 289000, "stock": 15, "image": "url" }
]
```

Index: `slug` (unique), `storeId`, `categoryId`, `status`, text index trên `name` + `tags` + `brand` (tìm kiếm), `price`, `createdAt` (sắp xếp).

### 3.6 `carts`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| userId | ObjectId | ref `users`, **unique** |
| items | [Object] | xem bên dưới |
| createdAt, updatedAt | Date | |

Mỗi phần tử `items`:
| Trường | Kiểu | Ghi chú |
|---|---|---|
| productId | ObjectId | ref `products` |
| storeId | ObjectId | ref `stores` (để nhóm theo shop trong giỏ) |
| variantId | ObjectId | null nếu không có phân loại |
| quantity | Number | ≥ 1 |
| selected | Boolean | tick chọn để thanh toán |
| addedAt | Date | |

### 3.7 `wishlists`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| userId | ObjectId | ref `users` |
| productId | ObjectId | ref `products` |
| createdAt | Date | |

Index: `{ userId, productId }` unique.

### 3.8 `orders` (đơn tổng)
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| orderCode | String | **unique**, vd `SP20260431` |
| userId | ObjectId | ref `users`, người mua |
| subOrderIds | [ObjectId] | ref `sub_orders` |
| shippingAddress | Object | **snapshot**: receiverName, receiverPhone, province, district, ward, street |
| subtotal | Number | tổng tiền hàng |
| shippingFee | Number | tổng phí ship |
| discountShipping | Number | giảm phí ship |
| discountVoucher | Number | giảm từ voucher |
| totalAmount | Number | khách phải trả |
| voucherCode | String | |
| paymentMethod | String | `cod` / `bank_transfer` / `e_wallet` |
| paymentStatus | String | `unpaid` / `paid` / `refunded` |
| paidAt | Date | |
| note | String | ghi chú của khách |
| status | String | `pending` / `processing` / `completed` / `cancelled` (tổng hợp từ đơn con) |
| createdAt, updatedAt | Date | |

Index: `orderCode` (unique), `userId + createdAt`.

### 3.9 `sub_orders` (đơn con theo shop)
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| subOrderCode | String | **unique** |
| orderId | ObjectId | ref `orders` |
| storeId | ObjectId | ref `stores`, index |
| userId | ObjectId | ref `users` (người mua) |
| items | [Object] | xem bên dưới (snapshot) |
| subtotal | Number | tiền hàng của shop này |
| shippingFee | Number | |
| discount | Number | phần giảm giá áp cho shop |
| commissionRate | Number | % hoa hồng tại thời điểm đặt |
| commissionAmount | Number | tiền sàn thu |
| sellerRevenue | Number | shop thực nhận = subtotal − commissionAmount |
| status | String | `pending` → `confirmed` → `shipping` → `delivered` → `completed`; hoặc `cancelled` / `returned` |
| statusHistory | [{ status, at, by, note }] | lịch sử đổi trạng thái |
| shipping.carrier | String | đơn vị vận chuyển |
| shipping.trackingCode | String | mã vận đơn |
| confirmedAt, shippedAt, deliveredAt, completedAt, cancelledAt | Date | |
| cancelReason | String | |
| cancelledBy | String | `buyer` / `seller` / `admin` |
| createdAt, updatedAt | Date | |

Mỗi phần tử `items` (snapshot):
`productId`, `variantId`, `name`, `image`, `variantName`, `price`, `quantity`, `lineTotal`.

Index: `storeId + status + createdAt`, `orderId`.

### 3.10 `payments`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| orderId | ObjectId | ref `orders` |
| userId | ObjectId | |
| method | String | `cod` / `bank_transfer` / `e_wallet` |
| provider | String | vd `momo`, `vnpay` |
| amount | Number | |
| status | String | `pending` / `success` / `failed` / `refunded` |
| transactionId | String | mã giao dịch bên cổng thanh toán |
| rawResponse | Object | phản hồi gốc của cổng (để đối chiếu) |
| paidAt | Date | |
| createdAt, updatedAt | Date | |

### 3.11 `reviews`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| productId | ObjectId | ref `products`, index |
| storeId | ObjectId | ref `stores` |
| userId | ObjectId | ref `users` |
| subOrderId | ObjectId | ref `sub_orders` (chỉ người đã mua mới được đánh giá) |
| rating | Number | 1–5 |
| comment | String | |
| images | [String] | |
| sellerReply | Object | `{ content, repliedAt }` |
| status | String | `visible` / `hidden` |
| createdAt, updatedAt | Date | |

Index: `{ userId, productId, subOrderId }` unique (mỗi lần mua đánh giá 1 lần).

### 3.12 `vouchers`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| code | String | **unique**, in hoa |
| title | String | |
| scope | String | `platform` (sàn) / `store` (của shop) |
| storeId | ObjectId | bắt buộc khi scope = store |
| type | String | `percent` / `fixed` / `free_ship` |
| value | Number | % hoặc số tiền |
| maxDiscount | Number | giảm tối đa (với percent) |
| minOrderValue | Number | đơn tối thiểu |
| usageLimit | Number | tổng lượt dùng |
| usedCount | Number | đã dùng |
| perUserLimit | Number | mỗi người dùng tối đa |
| startAt | Date | |
| endAt | Date | |
| active | Boolean | |
| createdBy | ObjectId | ref `users` |
| createdAt, updatedAt | Date | |

### 3.13 `voucher_usages`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| voucherId | ObjectId | |
| userId | ObjectId | |
| orderId | ObjectId | |
| discountAmount | Number | |
| createdAt | Date | |

### 3.14 `payouts`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| storeId | ObjectId | ref `stores` |
| periodFrom, periodTo | Date | kỳ đối soát |
| subOrderIds | [ObjectId] | các đơn con được tính |
| grossAmount | Number | tổng doanh thu |
| commissionAmount | Number | |
| netAmount | Number | shop nhận |
| status | String | `pending` / `processing` / `paid` / `failed` |
| bankAccount | Object | snapshot tài khoản nhận |
| paidAt | Date | |
| note | String | |
| createdAt, updatedAt | Date | |

### 3.15 `notifications`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| userId | ObjectId | người nhận |
| type | String | `order` / `promotion` / `system` / `review` |
| title | String | |
| content | String | |
| link | String | đường dẫn khi bấm |
| refId | ObjectId | id đối tượng liên quan |
| read | Boolean | mặc định false |
| readAt | Date | |
| createdAt | Date | |

Index: `userId + read + createdAt`. Có thể đặt TTL index xóa sau 90 ngày.

### 3.16 `banners`
| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| title | String | |
| subtitle | String | |
| image | String | |
| link | String | |
| position | String | `hero` / `side` |
| order | Number | |
| startAt, endAt | Date | |
| active | Boolean | |
| createdAt, updatedAt | Date | |

### 3.17 `seller_applications`
Hồ sơ đăng ký ở `seller-register.html` (3 bước), chờ admin duyệt.

| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| userId | ObjectId | ref `users` |
| shopName | String | |
| shopCategory | String | ngành hàng chính |
| shopCity | String | nơi gửi hàng |
| shopDesc | String | |
| ownerName | String | họ tên chủ shop |
| phone | String | |
| idNumber | String | số CCCD (nên mã hóa) |
| idImages | [String] | ảnh CCCD (lưu private) |
| agreedPolicyAt | Date | thời điểm đồng ý chính sách |
| status | String | `pending` / `approved` / `rejected` |
| reviewedBy | ObjectId | admin duyệt |
| reviewedAt | Date | |
| rejectReason | String | |
| createdAt, updatedAt | Date | |

### 3.18 `store_follows` *(bổ sung)*
Cần vì `stores.stats.followerCount` có nhưng chưa có nơi lưu ai theo dõi.

| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| userId | ObjectId | ref `users` |
| storeId | ObjectId | ref `stores` |
| createdAt | Date | |

Index: `{ userId, storeId }` unique. Method: `toggle(userId, storeId)` (cập nhật `followerCount`), `listByUser(userId)`, `isFollowing(userId, storeId)`.

### 3.19 `return_requests` *(bổ sung)*
Cần vì `sub_orders` có `requestReturn()` / `resolveReturn()` và trạng thái `returned` nhưng chưa có nơi lưu hồ sơ đổi trả.

| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| subOrderId | ObjectId | ref `sub_orders` |
| userId | ObjectId | người mua |
| storeId | ObjectId | ref `stores` |
| items | [{ productId, variantId, quantity }] | hàng muốn trả |
| reason | String | `damaged` / `wrong_item` / `not_as_described` / `other` |
| description | String | |
| images | [String] | ảnh minh chứng |
| type | String | `refund` / `exchange` |
| refundAmount | Number | |
| status | String | `pending` / `approved` / `rejected` / `completed` |
| resolvedBy | ObjectId | seller hoặc admin xử lý |
| resolvedNote | String | |
| createdAt, updatedAt | Date | |

### 3.20 `reports` *(bổ sung)*
Để admin kiểm duyệt nội dung (sàn multivendor bắt buộc phải có cơ chế này).

| Thuộc tính | Kiểu | Ghi chú |
|---|---|---|
| reporterId | ObjectId | ref `users` |
| targetType | String | `product` / `store` / `review` / `user` |
| targetId | ObjectId | id đối tượng bị báo cáo |
| reason | String | `fake` / `prohibited` / `scam` / `offensive` / `other` |
| description | String | |
| status | String | `open` / `resolved` / `dismissed` |
| handledBy | ObjectId | admin xử lý |
| handledAt | Date | |
| createdAt, updatedAt | Date | |

### 3.21 Bổ sung vào collection có sẵn
- `users`: thêm `refreshTokens: [{ tokenHash, expiresAt, device }]` (hoặc `tokenVersion: Number`) để đăng xuất / thu hồi JWT, vì dự án đã dùng JWT.
- `orders`: thêm `cancelledAt`, `cancelReason`.
- `counters` (tùy chọn): `{ _id: "order-2026", seq: 31 }` để `generateOrderCode()` tăng số atomic, tránh trùng mã khi đặt đồng thời.
- Chat người mua – shop (`conversations`, `messages`): **không bắt buộc**, ghi vào mục "hướng phát triển" của báo cáo nếu không kịp làm.

---

## 4. Phương thức (methods) theo collection

Quy ước (theo Mongoose):
- **instance** = gọi trên một document: `user.comparePassword(pw)`.
- **static** = gọi trên model: `Product.search({...})`.
- **virtual** = thuộc tính tính toán, không lưu DB.
- **hook** = middleware tự chạy (`pre('save')`, `post('save')`...).
- Ký hiệu quyền: 🅱 buyer, 🅢 seller, 🅐 admin.

### 4.1 `users`
| Phương thức | Loại | Mô tả |
|---|---|---|
| register(data) | static | Tạo tài khoản, kiểm tra trùng email/phone, sinh token xác minh email |
| login(email, password) | static | Kiểm tra mật khẩu + trạng thái, cập nhật `lastLoginAt`, trả user |
| comparePassword(pw) | instance | So sánh mật khẩu với `passwordHash` (bcrypt) |
| generateAuthToken() | instance | Tạo JWT (access/refresh) |
| generateResetToken() | instance | Sinh `resetPasswordToken` + hạn 15 phút |
| resetPassword(token, newPw) | static | Đặt lại mật khẩu bằng token còn hạn |
| changePassword(oldPw, newPw) | instance | Đổi mật khẩu khi đã đăng nhập |
| verifyEmail(token) | static | Xác minh email, đặt `emailVerified = true` |
| updateProfile(data) | instance | Cập nhật tên, avatar, giới tính, ngày sinh |
| lock(reason) / unlock() | instance 🅐 | Khóa / mở khóa tài khoản |
| softDelete() | instance | Đặt `deleted = true`, `deletedAt` |
| fullProfile | virtual | Trả về user kèm store (nếu là seller) |
| pre('save') | hook | Băm mật khẩu khi `passwordHash` thay đổi |

### 4.2 `addresses`
| Phương thức | Loại | Mô tả |
|---|---|---|
| listByUser(userId) | static | Danh sách địa chỉ, địa chỉ mặc định lên đầu |
| addAddress(userId, data) | static | Thêm địa chỉ; địa chỉ đầu tiên tự là mặc định |
| setDefault() | instance | Đặt làm mặc định, bỏ mặc định các địa chỉ khác |
| fullText | virtual | Ghép "số nhà, phường, quận, tỉnh" |
| pre('remove') | hook | Nếu xóa địa chỉ mặc định, chuyển mặc định sang địa chỉ khác |

### 4.3 `stores`
| Phương thức | Loại | Mô tả |
|---|---|---|
| createFromApplication(app) | static 🅐 | Tạo gian hàng từ hồ sơ được duyệt, đổi role user thành `seller` |
| findBySlug(slug) | static | Lấy gian hàng + thống kê để hiển thị trang shop |
| updateInfo(data) | instance 🅢 | Sửa tên, logo, banner, mô tả, nơi gửi hàng |
| updateBankAccount(data) | instance 🅢 | Cập nhật tài khoản nhận tiền |
| recalcStats() | instance | Tính lại `productCount`, `ratingAvg`, `orderCount`, `totalRevenue` bằng aggregation |
| suspend(reason) / activate() | instance 🅐 | Tạm khóa / kích hoạt shop (khóa thì ẩn sản phẩm) |
| getDashboard(range) | instance 🅢 | Doanh thu 7/30 ngày, đơn chờ xác nhận, sản phẩm sắp hết hàng |
| topStores(limit) | static | Gian hàng nổi bật cho trang chủ |
| pre('save') | hook | Tự sinh `slug` từ `name` (không dấu, không trùng) |

### 4.4 `categories`
| Phương thức | Loại | Mô tả |
|---|---|---|
| getTree() | static | Trả cây danh mục cha–con cho menu |
| getChildren(parentId) | static | Danh mục con trực tiếp |
| getBreadcrumb() | instance | Chuỗi danh mục từ gốc tới hiện tại |
| getDescendantIds() | instance | Id của mọi danh mục con (để lọc sản phẩm theo nhóm) |
| countProducts() | instance | Số sản phẩm đang bán trong danh mục |
| reorder(list) | static 🅐 | Sắp xếp lại `position` |
| pre('save') | hook | Sinh `slug`; chặn tạo vòng lặp cha–con |

### 4.5 `products`
| Phương thức | Loại | Mô tả |
|---|---|---|
| createProduct(storeId, data) | static 🅢 | Đăng sản phẩm (form `seller-post-product`), kiểm tra ảnh ≤ 8, `oldPrice > price`, trạng thái ban đầu `pending` hoặc `draft` |
| updateProduct(data) | instance 🅢 | Sửa thông tin; chỉ chủ shop mới sửa được |
| search({q, categoryId, minPrice, maxPrice, storeId, sort, page, limit}) | static | Tìm kiếm, lọc, sắp xếp, phân trang (trang danh sách sản phẩm) |
| findBySlug(slug) | static | Chi tiết sản phẩm + shop + phân loại |
| getRelated(limit) | instance | Sản phẩm cùng danh mục |
| getFlashSale(limit) | static | Sản phẩm giảm giá nhiều nhất |
| getBestSellers(limit) | static | Sắp theo `sold` |
| decreaseStock(variantId, qty) | instance | Trừ kho atomic (`$inc` có điều kiện `stock >= qty`), tăng `sold` |
| increaseStock(variantId, qty) | instance | Hoàn kho khi hủy/trả đơn |
| isAvailable(variantId, qty) | instance | Kiểm tra còn đủ hàng |
| recalcRating() | instance | Tính lại `ratingAvg`, `ratingCount` từ `reviews` |
| incrementView() | instance | Tăng `viewCount` |
| publish() / hide() | instance 🅢 | Bật / ẩn sản phẩm |
| approve() / reject(reason) / ban() | instance 🅐 | Duyệt, từ chối, cấm sản phẩm |
| lowStock(storeId, threshold) | static 🅢 | Sản phẩm sắp hết hàng |
| discountPercent | virtual | Tính % giảm từ `price` và `oldPrice` |
| inStock | virtual | `stock > 0` |
| pre('save') | hook | Sinh `slug`, tính lại `discountPercent`, cộng `stock` từ các variants |
| post('save') | hook | Cập nhật `stores.stats.productCount` |

### 4.6 `carts`
| Phương thức | Loại | Mô tả |
|---|---|---|
| getOrCreate(userId) | static | Lấy giỏ hoặc tạo mới |
| addItem(productId, variantId, qty) | instance | Thêm; nếu đã có thì cộng dồn, không vượt tồn kho |
| updateQuantity(itemId, qty) | instance | Đổi số lượng (qty = 0 thì xóa) |
| removeItem(itemId) | instance | Xóa 1 dòng |
| toggleSelect(itemId) / selectAll(flag) | instance | Tick chọn thanh toán |
| clear() / clearSelected() | instance | Xóa giỏ / xóa các dòng đã đặt |
| groupByStore() | instance | Nhóm dòng theo shop (giao diện giỏ hàng) |
| calcSummary(voucherCode) | instance | Tạm tính, phí ship, giảm giá, tổng |
| validateItems() | instance | Loại sản phẩm hết hàng/ngừng bán trước khi thanh toán |
| mergeGuestCart(items) | instance | Gộp giỏ tạm (localStorage) vào giỏ sau khi đăng nhập |

### 4.7 `wishlists`
| Phương thức | Loại | Mô tả |
|---|---|---|
| toggle(userId, productId) | static | Thích / bỏ thích |
| listByUser(userId, page) | static | Danh sách yêu thích kèm thông tin sản phẩm |
| isWished(userId, productId) | static | Kiểm tra đã thích chưa |
| countByProduct(productId) | static | Số lượt thích |

### 4.8 `orders`
| Phương thức | Loại | Mô tả |
|---|---|---|
| checkout(userId, {addressId, paymentMethod, voucherCode, note}) | static 🅱 | Tạo đơn tổng + các đơn con từ các dòng đã chọn trong giỏ, trừ kho, ghi voucher, xóa dòng giỏ (nên dùng transaction) |
| generateOrderCode() | static | Sinh mã `SP` + năm + số tăng dần |
| listByUser(userId, {status, page}) | static 🅱 | Đơn hàng của tôi |
| getDetail(orderCode) | static | Chi tiết đơn kèm đơn con |
| cancel(reason) | instance 🅱 | Hủy khi chưa có đơn con nào được xác nhận; hoàn kho, hoàn voucher |
| syncStatus() | instance | Tính trạng thái tổng từ các đơn con |
| markPaid(paymentId) | instance | Đặt `paymentStatus = paid`, ghi `paidAt` |
| calcTotals() | instance | Tính `subtotal`, `shippingFee`, `totalAmount` |
| stats(range) | static 🅐 | Số đơn, doanh thu toàn sàn theo ngày/tháng |
| pre('save') | hook | Tự tính `totalAmount` |

### 4.9 `sub_orders`
| Phương thức | Loại | Mô tả |
|---|---|---|
| listByStore(storeId, {status, page}) | static 🅢 | Đơn của shop (tab Đơn hàng trong dashboard) |
| confirm() | instance 🅢 | `pending → confirmed` ("Xác nhận và giao") |
| ship({carrier, trackingCode}) | instance 🅢 | `confirmed → shipping`, lưu mã vận đơn |
| markDelivered() | instance 🅢 | `shipping → delivered` ("Đã giao xong") |
| complete() | instance | `delivered → completed` sau thời gian đổi trả (7 ngày) hoặc khi khách xác nhận; tính doanh thu shop |
| cancel(by, reason) | instance | Hủy, hoàn kho |
| requestReturn(reason) / resolveReturn(result) | instance | Đổi trả / hoàn tiền |
| pushStatus(status, by, note) | instance | Ghi `statusHistory` và mốc thời gian (hàm nội bộ) |
| canTransitionTo(status) | instance | Kiểm tra bước chuyển hợp lệ |
| calcCommission() | instance | Tính `commissionAmount`, `sellerRevenue` |
| revenueByStore(storeId, range) | static 🅢 | Doanh thu theo ngày cho biểu đồ |
| countByStatus(storeId) | static 🅢 | Số đơn theo từng trạng thái |
| post('save') | hook | Gọi `order.syncStatus()`, tạo thông báo cho người mua |

### 4.10 `payments`
| Phương thức | Loại | Mô tả |
|---|---|---|
| createPayment(order, method) | static | Tạo giao dịch, với ví/chuyển khoản thì tạo link/QR thanh toán |
| handleCallback(payload) | static | Xử lý webhook cổng thanh toán (kiểm tra chữ ký, cập nhật trạng thái) |
| markSuccess(transactionId) | instance | Thành công, cập nhật đơn là đã thanh toán |
| markFailed(reason) | instance | Thất bại |
| refund(amount, reason) | instance 🅐 | Hoàn tiền |
| listByOrder(orderId) | static | Lịch sử giao dịch của đơn |

### 4.11 `reviews`
| Phương thức | Loại | Mô tả |
|---|---|---|
| createReview(userId, subOrderId, productId, data) | static 🅱 | Chỉ tạo khi đơn đã hoàn thành, mỗi sản phẩm mỗi lần mua một đánh giá |
| listByProduct(productId, {rating, page}) | static | Danh sách đánh giá, lọc theo sao |
| ratingSummary(productId) | static | Điểm trung bình và số lượng từng mức sao |
| reply(content) | instance 🅢 | Shop phản hồi |
| hide() / show() | instance 🅐 | Ẩn / hiện đánh giá vi phạm |
| edit(data) | instance 🅱 | Sửa trong 7 ngày |
| post('save') | hook | Gọi `product.recalcRating()` và `store.recalcStats()` |

### 4.12 `vouchers`
| Phương thức | Loại | Mô tả |
|---|---|---|
| createVoucher(data) | static 🅢🅐 | Tạo mã (shop chỉ tạo `scope = store`) |
| validate(code, userId, cartSummary) | static | Kiểm tra: còn hạn, còn lượt, đủ đơn tối thiểu, đúng shop, chưa vượt giới hạn mỗi người |
| calcDiscount(amount) | instance | Số tiền giảm (có giới hạn `maxDiscount`) |
| apply(userId, orderId) | instance | Tăng `usedCount`, ghi `voucher_usages` |
| revoke(userId, orderId) | instance | Hoàn lượt dùng khi hủy đơn |
| listAvailable(userId, storeIds) | static | Voucher người dùng có thể dùng |
| deactivate() | instance | Tắt mã |
| isExpired | virtual | `endAt < now` |
| isAvailable | virtual | Còn hiệu lực và còn lượt |

### 4.13 `voucher_usages`
| Phương thức | Loại | Mô tả |
|---|---|---|
| countByUser(voucherId, userId) | static | Số lần người này đã dùng |
| listByVoucher(voucherId) | static 🅢🅐 | Thống kê ai đã dùng |
| removeByOrder(orderId) | static | Xóa khi đơn bị hủy |

### 4.14 `payouts`
| Phương thức | Loại | Mô tả |
|---|---|---|
| generateForStore(storeId, from, to) | static 🅐 | Gom các đơn con `completed` chưa đối soát, tính tổng, hoa hồng, thực nhận |
| markPaid(note) | instance 🅐 | Đã chuyển tiền |
| markFailed(reason) | instance 🅐 | Chuyển thất bại |
| listByStore(storeId) | static 🅢 | Lịch sử nhận tiền |
| availableBalance(storeId) | static 🅢 | Số tiền shop có thể rút |

### 4.15 `notifications`
| Phương thức | Loại | Mô tả |
|---|---|---|
| notify(userId, {type, title, content, link}) | static | Tạo thông báo (gọi từ các hook khác) |
| notifyMany(userIds, payload) | static 🅐 | Gửi hàng loạt |
| listByUser(userId, {page}) | static | Danh sách mới nhất |
| unreadCount(userId) | static | Số chưa đọc (hiện trên chuông) |
| markRead() | instance | Đánh dấu đã đọc |
| markAllRead(userId) | static | Đọc hết |

### 4.16 `banners`
| Phương thức | Loại | Mô tả |
|---|---|---|
| getActive(position) | static | Banner đang hiển thị theo vị trí và thời gian |
| reorder(list) | static 🅐 | Đổi thứ tự |
| toggleActive() | instance 🅐 | Bật / tắt |

### 4.17 `seller_applications`
| Phương thức | Loại | Mô tả |
|---|---|---|
| submit(userId, data) | static 🅱 | Nộp hồ sơ từ form 3 bước; mỗi user chỉ có 1 hồ sơ đang chờ |
| getByUser(userId) | static | Xem trạng thái hồ sơ |
| listPending(page) | static 🅐 | Hồ sơ chờ duyệt |
| approve(adminId) | instance 🅐 | Duyệt, gọi `Store.createFromApplication`, gửi thông báo |
| reject(adminId, reason) | instance 🅐 | Từ chối kèm lý do, cho phép nộp lại |
| maskedIdNumber | virtual | Che số CCCD khi hiển thị (`********1234`) |

### 4.18a `return_requests`, `reports`
| Phương thức | Loại | Mô tả |
|---|---|---|
| return_requests.create(userId, subOrderId, data) | static 🅱 | Chỉ khi đơn `delivered`, trong 7 ngày |
| return_requests.approve() / reject(note) | instance 🅢🅐 | Xử lý yêu cầu; duyệt thì hoàn kho + `payments.refund` |
| reports.create(reporterId, data) | static | Gửi báo cáo, mỗi người 1 báo cáo / đối tượng |
| reports.resolve(adminId, action) / dismiss() | instance 🅐 | Xử lý (ẩn sản phẩm, khóa shop...) hoặc bỏ qua |

### 4.18 Phương thức xuyên collection (service)
Các thao tác chạm nhiều collection nên đặt ở lớp service và chạy trong **transaction**:

| Hàm | Collections liên quan | Mô tả |
|---|---|---|
| placeOrder() | carts, products, orders, sub_orders, vouchers, voucher_usages, payments, notifications | Đặt hàng trọn vẹn: nếu bước nào lỗi thì rollback |
| cancelOrder() | orders, sub_orders, products, vouchers, payments | Hủy đơn, hoàn kho/voucher/tiền |
| completeSubOrder() | sub_orders, orders, stores, products | Hoàn tất đơn, cập nhật doanh thu, `sold` |
| approveSeller() | seller_applications, users, stores, notifications | Duyệt người bán |
| syncStatsJob() | stores, products | Job chạy định kỳ tính lại số liệu thống kê |
| autoCompleteJob() | sub_orders | Tự chuyển `delivered → completed` sau 7 ngày |
| expireVoucherJob() | vouchers | Tắt voucher quá hạn |

---

## 5. Ví dụ document

**products**
```json
{
  "_id": "665f0c...",
  "storeId": "665e11...",
  "categoryId": "665a02...",
  "name": "Đèn ngủ gỗ sồi ánh sáng ấm",
  "slug": "den-ngu-go-soi-anh-sang-am",
  "price": 259000,
  "oldPrice": 324000,
  "discountPercent": 20,
  "stock": 35,
  "sold": 120,
  "images": ["/uploads/p1.jpg", "/uploads/p2.jpg"],
  "variants": [],
  "shipping": { "weight": 500, "length": 15, "width": 15, "height": 25, "methods": ["standard"], "freeShip": false },
  "ratingAvg": 4.8,
  "ratingCount": 36,
  "status": "active",
  "createdAt": "2026-11-03T08:00:00Z",
  "updatedAt": "2026-11-03T08:00:00Z"
}
```

**sub_orders**
```json
{
  "subOrderCode": "SP20260431-1",
  "orderId": "666a00...",
  "storeId": "665e11...",
  "items": [
    { "productId": "665f0c...", "name": "Đèn ngủ gỗ sồi", "price": 259000, "quantity": 2, "lineTotal": 518000 }
  ],
  "subtotal": 518000,
  "shippingFee": 20000,
  "commissionRate": 5,
  "commissionAmount": 25900,
  "sellerRevenue": 492100,
  "status": "pending",
  "statusHistory": [{ "status": "pending", "at": "2026-11-03T09:00:00Z", "by": "system" }]
}
```

---

## 6. Gợi ý khi triển khai

1. **Tồn kho**: trừ kho bằng `$inc` có điều kiện `stock >= quantity` (atomic) khi tạo đơn; hoàn kho khi hủy.
2. **Số liệu thống kê** (`ratingAvg`, `sold`, `stats.*`) là dữ liệu dẫn xuất, cập nhật khi có review/đơn mới; có thể chạy lại bằng aggregation nếu lệch.
3. **Bảo mật**: không trả `passwordHash`, token; mã hóa/hạn chế truy cập `idNumber`, `idImages`, `bankAccount`.
4. **Phân quyền**: seller chỉ được thao tác `products`, `sub_orders` có `storeId` của mình; kiểm tra ở server, không tin dữ liệu từ client.
5. **Giai đoạn đầu** có thể bỏ bớt: `payments`, `payouts`, `banners`, `voucher_usages`, `notifications` rồi thêm sau. Lõi tối thiểu: `users`, `stores`, `categories`, `products`, `carts`, `orders`, `sub_orders`, `reviews`.
