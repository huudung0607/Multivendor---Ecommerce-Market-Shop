// Du lieu mau: node seeds/seed.js
// Chi THEM du lieu con thieu, khong xoa / sua du lieu co san. Chay lai nhieu lan khong bi trung.
require("dotenv").config({ quiet: true });
const assert = require("assert");
const mongoose = require("mongoose");

const User = require("../models/user.model");
const Store = require("../models/store.model");
const Category = require("../models/category.model");
const Product = require("../models/product.model");
const Order = require("../models/order.model");
const SubOrder = require("../models/sub-order.model");
const Payment = require("../models/payment.model");
const Review = require("../models/review.model");
const Voucher = require("../models/voucher.model");
const Banner = require("../models/banner.model");
const Address = require("../models/address.model");
const SellerApplication = require("../models/seller-application.model");
const cartHelper = require("../helpers/cart.helper");
const ratingHelper = require("../helpers/rating.helper");

// Tai khoan mau dung email @example.com nen khong bao gio gui mail that
const PASSWORD = "Demo@12345";
const DAY = 24 * 60 * 60 * 1000;
const ago = (days) => new Date(Date.now() - days * DAY);

// Anh that da tai san, nguon ghi trong public/client/images/seed/CREDITS.md
const image = (file) => `/client/images/seed/${file}.jpg`;

// Tim theo filter, chua co thi tao
const ensure = async (Model, filter, data) =>
  (await Model.findOne(filter)) || (await Model.create({ ...filter, ...data }));

// [ten, icon]
const CATEGORIES = [
  ["Thời trang", "fa-shirt"],
  ["Điện tử", "fa-mobile-screen"],
  ["Nhà cửa", "fa-couch"],
  ["Làm đẹp", "fa-spa"],
  ["Thể thao", "fa-dumbbell"],
  ["Mẹ & bé", "fa-baby"],
  ["Sách & văn phòng", "fa-book"],
  ["Thực phẩm", "fa-utensils"],
];

// Gian hang: san pham = [ten, gia, giaGoc, kho, phanLoai?], anh = p-<so gian hang>-<so san pham>.jpg
const STORES = [
  { slug: "tiem-gom-nho", category: "Nhà cửa", products: [
    ["Cốc gốm men xanh thủ công", 129000, 160000, 45],
    ["Bộ 4 chén cơm gốm mộc", 219000, null, 30],
    ["Bình hoa gốm dáng cao", 349000, 420000, 15],
    ["Đèn ngủ gỗ sồi ánh sáng ấm", 259000, 324000, 35, ["Gỗ sồi", "Gỗ óc chó"]],
    ["Đĩa gốm vẽ tay hoa cúc", 99000, null, 60],
    ["Chậu cây gốm mini", 69000, 89000, 80],
  ] },
  { name: "TechZone Official", owner: "Trần Minh Khoa", category: "Điện tử", city: "TP. Hồ Chí Minh", products: [
    ["Tai nghe Bluetooth chống ồn", 690000, 990000, 50, ["Đen", "Trắng"]],
    ["Chuột không dây im lặng", 189000, 250000, 120],
    ["Bàn phím cơ 87 phím", 890000, 1090000, 40, ["Switch đỏ", "Switch nâu"]],
    ["Sạc dự phòng 20000mAh", 459000, 550000, 70],
    ["Loa mini chống nước", 329000, null, 55],
    ["Đồng hồ thông minh theo dõi sức khỏe", 1290000, 1690000, 25],
  ] },
  { name: "Mộc Fashion", owner: "Lê Thu Hà", category: "Thời trang", city: "Đà Nẵng", products: [
    ["Áo thun cotton basic", 149000, 199000, 150, ["Size M", "Size L", "Size XL"]],
    ["Quần jean ống rộng", 359000, 450000, 60, ["Size 29", "Size 31"]],
    ["Váy linen dáng dài", 429000, null, 35],
    ["Áo khoác gió 2 lớp", 389000, 520000, 45],
    ["Giày sneaker trắng", 549000, 699000, 40, ["Size 39", "Size 41"]],
    ["Túi tote vải canvas", 119000, null, 90],
  ] },
  { name: "Glow Beauty", owner: "Phạm Ngọc Anh", category: "Làm đẹp", city: "Hà Nội", products: [
    ["Kem chống nắng SPF50+", 279000, 350000, 100],
    ["Son kem lì lâu trôi", 189000, 240000, 130, ["Đỏ gạch", "Hồng đất"]],
    ["Sữa rửa mặt dịu nhẹ", 159000, null, 85],
    ["Serum vitamin C 30ml", 319000, 420000, 60],
    ["Mặt nạ giấy hộp 10 miếng", 129000, 170000, 200],
    ["Nước hoa hồng không cồn", 199000, null, 75],
  ] },
  { name: "SportLife VN", owner: "Võ Quốc Bảo", category: "Thể thao", city: "Cần Thơ", products: [
    ["Thảm yoga chống trượt 8mm", 249000, 320000, 65],
    ["Bóng rổ da PU số 7", 299000, null, 40],
    ["Tạ tay bọc cao su 5kg", 219000, 260000, 50],
    ["Bình nước thể thao 1 lít", 99000, 130000, 150],
    ["Vợt cầu lông carbon", 559000, 750000, 30],
    ["Dây nhảy lõi thép", 59000, null, 180],
  ] },
  { name: "Nhà Sách Bình Minh", owner: "Đỗ Thanh Tùng", category: "Sách & văn phòng", city: "Hải Phòng", products: [
    ["Sổ tay bìa da A5", 89000, 120000, 140],
    ["Bộ bút gel 12 màu", 65000, null, 200],
    ["Sách kỹ năng quản lý thời gian", 98000, 125000, 70],
    ["Đèn bàn đọc sách chống cận", 279000, 360000, 35],
    ["Balo laptop chống nước", 399000, 490000, 45],
    ["Hộp bút gỗ để bàn", 119000, null, 60],
  ] },
];

const BUYERS = [
  ["khach1@example.com", "Nguyễn Văn An", "0901000001", "TP. Hồ Chí Minh", "Phường Bến Nghé", "12 Lê Lợi"],
  ["khach2@example.com", "Trần Thị Bình", "0901000002", "Hà Nội", "Phường Dịch Vọng", "45 Xuân Thủy"],
  ["khach3@example.com", "Lê Hoàng Cường", "0901000003", "Đà Nẵng", "Phường Hải Châu", "8 Bạch Đằng"],
  ["khach4@example.com", "Phạm Mỹ Duyên", "0901000004", "Cần Thơ", "Phường Ninh Kiều", "101 Trần Phú"],
];

// [trang thai, so ngay truoc]: trai deu 12 thang de bieu do tong quan co du lieu
const ORDERS = [
  ["completed", 330], ["completed", 300], ["completed", 262], ["completed", 231], ["completed", 205],
  ["completed", 170], ["cancelled", 150], ["completed", 141], ["completed", 112], ["completed", 95],
  ["completed", 78], ["completed", 61], ["completed", 47], ["cancelled", 33], ["completed", 26],
  ["completed", 18], ["completed", 12], ["delivered", 6], ["delivered", 5], ["shipping", 3],
  ["shipping", 2], ["confirmed", 2], ["pending", 1], ["pending", 1], ["pending", 0],
];
const FLOW = ["pending", "confirmed", "shipping", "delivered", "completed"];
const COMMENTS = [
  [5, "Hàng đẹp, đóng gói cẩn thận, giao nhanh."],
  [4, "Chất lượng ổn so với giá, sẽ ủng hộ tiếp."],
  [5, "Đúng mô tả, shop tư vấn nhiệt tình."],
  [3, "Dùng được, giao hàng hơi chậm."],
];

const user = (email, data) => ensure(User, { email }, { passwordHash: PASSWORD, emailVerified: true, ...data });

const run = async () => {
  await mongoose.connect(process.env.DATABASE, { dbName: "multivendor-ecommerce" });
  const categoryMap = {};
  for (const [i, [name, icon]] of CATEGORIES.entries()) {
    categoryMap[name] = await ensure(Category, { name }, { icon, position: i + 1 });
  }

  // Gian hang + nguoi ban + san pham
  const allProducts = [];
  for (const [s, data] of STORES.entries()) {
    let store;
    if (data.slug) {
      // Gian hang co san trong DB: chi them san pham
      store = await Store.findOne({ slug: data.slug });
      if (!store) continue;
    } else {
      const owner = await user(`seller${s}@example.com`, { fullName: data.owner, role: "seller" });
      store = await ensure(Store, { ownerId: owner.id }, {
        name: data.name,
        description: `${data.name} - chuyên ${data.category.toLowerCase()}, đổi trả trong 7 ngày.`,
        logo: image(`p-${s}-0`),
        mainCategoryId: categoryMap[data.category].id,
        shipFrom: data.city,
        contactPhone: `091200000${s}`,
        contactEmail: owner.email,
        status: "active",
        verifiedAt: ago(340),
        stats: { followerCount: 40 * s + 7 },
      });
      await User.updateOne({ _id: owner.id }, { storeId: store.id });
    }

    for (const [p, [name, price, oldPrice, stock, variantNames]] of data.products.entries()) {
      const img = image(`p-${s}-${p}`);
      allProducts.push(await ensure(Product, { storeId: store.id, name }, {
        categoryId: categoryMap[data.category].id,
        description: `${name} do ${store.name} phân phối. Hàng mới 100%, kiểm tra trước khi giao, đổi trả trong 7 ngày nếu lỗi.`,
        brand: store.name,
        images: [img],
        price,
        oldPrice: oldPrice || undefined,
        stock,
        variants: (variantNames || []).map((v) => ({ name: v, price, stock: Math.floor(stock / variantNames.length), image: img })),
        attributes: [{ key: "Xuất xứ", value: "Việt Nam" }, { key: "Bảo hành", value: "6 tháng" }],
        status: "active",
      }));
    }
  }

  // 2 san pham cho admin duyet
  const first = allProducts[0];
  for (const [i, [name, price]] of [["Ấm trà gốm hỏa biến", 459000], ["Khay gỗ decor tròn", 179000]].entries()) {
    await ensure(Product, { storeId: first.storeId, name }, {
      categoryId: first.categoryId, price, stock: 20, images: [image(`pending-${i}`)], description: name, status: "pending",
    });
  }

  const buyers = [];
  for (const [email, fullName, phone, province, ward, street] of BUYERS) {
    const buyer = await user(email, { fullName, phone, role: "buyer" });
    const address = await ensure(Address, { userId: buyer.id }, {
      receiverName: fullName, receiverPhone: phone, province, ward, street, isDefault: true,
    });
    buyers.push({ buyer, address });
  }

  // Ho so nguoi ban cho duyet
  for (const [i, [shopName, shopCategory, shopCity, ownerName]] of [
    ["Bếp Nhà Mây", "Thực phẩm", "Đà Nẵng", "Hồ Thị Mây"],
    ["Tổ Ấm Bé Yêu", "Mẹ & bé", "Hà Nội", "Bùi Gia Hân"],
  ].entries()) {
    const applicant = await user(`applicant${i + 1}@example.com`, { fullName: ownerName, role: "buyer" });
    await ensure(SellerApplication, { userId: applicant.id }, {
      shopName, shopCategory, shopCity, ownerName,
      shopDesc: `Gian hàng ${shopCategory.toLowerCase()} mới đăng ký.`,
      phone: `093400000${i}`,
      idNumber: `00120000000${i}`,
      idImages: [`/client/images/seed/id-${i}.svg`], // anh gia, khong dung CCCD that
      agreedPolicyAt: ago(1),
      status: "pending",
    });
  }

  await ensure(Voucher, { code: "SHEEP10" }, { title: "Giảm 10% toàn sàn", type: "percent", value: 10, maxDiscount: 50000, minOrderValue: 200000, usageLimit: 500, perUserLimit: 3, startAt: ago(1), endAt: ago(-90) });
  await ensure(Voucher, { code: "GIAM30K" }, { title: "Giảm 30.000đ", type: "fixed", value: 30000, minOrderValue: 300000, usageLimit: 200, perUserLimit: 2, startAt: ago(1), endAt: ago(-60) });
  await ensure(Voucher, { code: "FREESHIP" }, { title: "Miễn phí vận chuyển", type: "free_ship", value: 30000, minOrderValue: 99000, usageLimit: 1000, perUserLimit: 5, startAt: ago(1), endAt: ago(-60) });
  await ensure(Voucher, { code: "GOMNHO15" }, { title: "Tiệm Gốm Nhỏ giảm 15%", scope: "store", storeId: first.storeId, type: "percent", value: 15, maxDiscount: 40000, minOrderValue: 150000, startAt: ago(1), endAt: ago(-60) });

  for (const [i, [title, link]] of [
    ["Siêu sale cuối năm", "/products-list?sale=1&sort=discount"],
    ["Đồ công nghệ giá tốt", "/products-list?cat=dien-tu"],
    ["Góc nhà xinh", "/products-list?cat=nha-cua"],
  ].entries()) {
    await ensure(Banner, { title }, { link, order: i + 1, image: image(`banner-${i + 1}`) });
  }

  // Don hang. Ma co dinh SPDEMOxx nen chay lai khong tao trung
  for (const [i, [status, days]] of ORDERS.entries()) {
    const orderCode = `SPDEMO${String(i + 1).padStart(3, "0")}`;
    if (await Order.exists({ orderCode })) continue;

    const { buyer, address } = buyers[i % buyers.length];
    // 1 hoac 2 gian hang moi don (moi gian hang co 6 san pham lien tiep)
    const picks = [allProducts[(i * 7) % allProducts.length]];
    if (i % 3 == 0) picks.push(allProducts[(i * 7 + 8) % allProducts.length]);

    const createdAt = ago(days);
    const open = status != "completed" && status != "cancelled";
    const order = new Order({
      orderCode,
      userId: buyer.id,
      shippingAddress: { receiverName: address.receiverName, receiverPhone: address.receiverPhone, province: address.province, ward: address.ward, street: address.street },
      paymentMethod: "cod",
      paymentStatus: status == "completed" ? "paid" : "unpaid",
      paidAt: status == "completed" ? createdAt : undefined,
      status: open ? (status == "pending" ? "pending" : "processing") : status,
      createdAt,
      updatedAt: createdAt,
    });

    const subOrders = [];
    for (const [j, product] of picks.entries()) {
      const variant = product.variants[0];
      const quantity = 1 + (i % 2);
      const price = variant ? variant.price : product.price;
      const store = await Store.findById(product.storeId);
      const history = status == "cancelled" ? ["pending", "cancelled"] : FLOW.slice(0, FLOW.indexOf(status) + 1);
      const subOrder = new SubOrder({
        subOrderCode: `${orderCode}-${j + 1}`,
        orderId: order.id,
        storeId: store.id,
        userId: buyer.id,
        items: [{ productId: product.id, variantId: variant ? variant.id : undefined, name: product.name, image: product.images[0], variantName: variant ? variant.name : undefined, price, quantity }],
        shippingFee: cartHelper.calcShipping(price * quantity),
        commissionRate: store.commissionRate,
        status,
        statusHistory: history.map((h) => ({ status: h, by: h == "pending" ? "buyer" : "seller", at: createdAt })),
        shippedAt: history.includes("shipping") ? createdAt : undefined,
        deliveredAt: history.includes("delivered") ? createdAt : undefined,
        completedAt: status == "completed" ? createdAt : undefined,
        cancelledAt: status == "cancelled" ? createdAt : undefined,
        cancelledBy: status == "cancelled" ? "buyer" : undefined,
        cancelReason: status == "cancelled" ? "Người mua đổi ý" : undefined,
        createdAt,
        updatedAt: createdAt,
      });
      await subOrder.save({ timestamps: false });
      subOrders.push(subOrder);

      if (status != "cancelled") {
        const inc = { stock: -quantity, sold: quantity };
        const filter = { _id: product.id };
        if (variant) {
          filter["variants._id"] = variant.id;
          inc["variants.$.stock"] = -quantity;
        }
        await Product.updateOne(filter, { $inc: inc });
      }
      if (status == "completed") {
        await Store.updateOne({ _id: store.id }, { $inc: { "stats.orderCount": 1, "stats.totalRevenue": subOrder.sellerRevenue } });
        // Chua lai vai don khong danh gia de con thu nut "Danh gia"
        if (i % 5 != 4) {
          const [rating, comment] = COMMENTS[(i + j) % COMMENTS.length];
          await Review.create({ productId: product._id, storeId: store._id, userId: buyer.id, subOrderId: subOrder.id, rating, comment });
          await ratingHelper.updateRating(product._id, store._id);
        }
      }
    }

    order.subOrderIds = subOrders.map((x) => x.id);
    order.subtotal = subOrders.reduce((sum, x) => sum + x.subtotal, 0);
    order.shippingFee = subOrders.reduce((sum, x) => sum + x.shippingFee, 0);
    await order.save({ timestamps: false });

    await Payment.create({
      orderId: order.id,
      userId: buyer.id,
      method: "cod",
      amount: order.totalAmount,
      status: status == "completed" ? "success" : status == "cancelled" ? "failed" : "pending",
      paidAt: status == "completed" ? createdAt : undefined,
    });
  }

  // So san pham dang ban cua tung shop
  for (const store of await Store.find({ deleted: false })) {
    store.stats.productCount = await Product.countDocuments({ storeId: store.id, status: "active", deleted: false });
    await store.save();
  }

  // Tu kiem tra: tien don tong khop don con, khong co san pham am kho
  for (const order of await Order.find({ orderCode: /^SPDEMO/ }).populate("subOrderIds")) {
    const total = order.subOrderIds.reduce((sum, x) => sum + x.subtotal + x.shippingFee, 0);
    assert.strictEqual(order.totalAmount, total, `Sai tong tien ${order.orderCode}`);
  }
  assert.strictEqual(await Product.countDocuments({ $or: [{ stock: { $lt: 0 } }, { "variants.stock": { $lt: 0 } }] }), 0, "Co san pham am kho");

  for (const Model of [Category, Store, Product, User, Order, SubOrder, Review, Voucher, Banner, SellerApplication]) {
    console.log(Model.modelName, await Model.countDocuments());
  }
};

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
