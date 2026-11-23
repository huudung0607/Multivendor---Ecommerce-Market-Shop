const Store = require("../../models/store.model");
const Product = require("../../models/product.model");
const SubOrder = require("../../models/sub-order.model");
const Category = require("../../models/category.model");

module.exports.sellerDashboard = async(req, res) => {
  const storeId = req.account.storeId;

  const store = await Store.findById(storeId);
  const categoryList = await Category.find({ active: true }).sort({ position: 1 });

  const productList = await Product.find({ storeId: storeId, deleted: false })
    .populate("categoryId", "name")
    .sort({ createdAt: -1 });

  const subOrderList = await SubOrder.find({ storeId: storeId })
    .populate("userId", "fullName")
    .sort({ createdAt: -1 })
    .limit(30);

  // Doanh thu = tong tien nguoi ban nhan duoc cua cac don da hoan thanh
  const revenueResult = await SubOrder.aggregate([
    { $match: { storeId: store._id, status: "completed" } },
    { $group: { _id: null, total: { $sum: "$sellerRevenue" } } },
  ]);

  const stat = {
    revenue: revenueResult.length > 0 ? revenueResult[0].total : 0,
    pendingOrder: await SubOrder.countDocuments({ storeId: storeId, status: "pending" }),
    activeProduct: await Product.countDocuments({ storeId: storeId, status: "active", deleted: false }),
    rating: store.stats.ratingAvg,
  };

  res.render("client/page/seller-dashboard.pug", {
    pageTitle: "Kênh người bán",
    store: store,
    categoryList: categoryList,
    productList: productList,
    subOrderList: subOrderList,
    stat: stat,
  })
}

module.exports.productCreate = async(req, res) => {
  try{
    const { name, categoryId, description, brand } = req.body;
    const price = Number(req.body.price);
    const stock = Number(req.body.stock);
    const oldPrice = req.body.oldPrice ? Number(req.body.oldPrice) : undefined;

    if(!name || name.trim().length < 3){
      res.json({ code: "error", message: "Tên sản phẩm cần ít nhất 3 ký tự" });
      return;
    }
    if(!categoryId || !(await Category.exists({ _id: categoryId }))){
      res.json({ code: "error", message: "Vui lòng chọn danh mục hợp lệ" });
      return;
    }
    if(!price || price < 1000){
      res.json({ code: "error", message: "Giá bán tối thiểu 1.000đ" });
      return;
    }
    if(oldPrice && oldPrice <= price){
      res.json({ code: "error", message: "Giá gốc phải lớn hơn giá bán" });
      return;
    }
    if(isNaN(stock) || stock < 1){
      res.json({ code: "error", message: "Kho cần ít nhất 1 sản phẩm" });
      return;
    }
    if(!req.body.images || req.body.images.length == 0){
      res.json({ code: "error", message: "Vui lòng tải ít nhất 1 ảnh sản phẩm" });
      return;
    }

    // Luon gan storeId tu tai khoan dang dang nhap, khong tin du lieu tu form
    await Product.create({
      storeId: req.account.storeId,
      categoryId: categoryId,
      name: name.trim(),
      description: description,
      brand: brand,
      images: req.body.images,
      price: price,
      oldPrice: oldPrice,
      stock: stock,
      status: "pending",
    });

    res.json({
      code: "success",
      message: "Đăng sản phẩm thành công, vui lòng chờ admin duyệt",
    })
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

// Nguoi ban tu an / hien san pham cua minh (chi khi da duoc duyet)
module.exports.productVisibility = async(req, res) => {
  try{
    const product = await Product.findOne({
      _id: req.params.id,
      storeId: req.account.storeId,
      deleted: false,
    });
    if(!product || !["active", "hidden"].includes(product.status)){
      res.json({ code: "error", message: "Không thể thay đổi sản phẩm này" });
      return;
    }

    product.status = product.status == "active" ? "hidden" : "active";
    await product.save();

    res.json({ code: "success", message: "Cập nhật sản phẩm thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.productDelete = async(req, res) => {
  try{
    const product = await Product.findOne({
      _id: req.params.id,
      storeId: req.account.storeId,
      deleted: false,
    });
    if(!product){
      res.json({ code: "error", message: "Không tìm thấy sản phẩm" });
      return;
    }

    product.deleted = true;
    product.deletedAt = new Date();
    await product.save();

    res.json({ code: "success", message: "Xóa sản phẩm thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

// Nguoi ban chuyen trang thai don: pending -> shipping -> delivered, hoac huy don khi con pending
module.exports.orderChangeStatus = async(req, res) => {
  try{
    const next = req.params.status;
    const flow = { shipping: "pending", delivered: "shipping", cancelled: "pending" };
    if(!flow[next]){
      res.json({ code: "error", message: "Trạng thái không hợp lệ" });
      return;
    }

    const subOrder = await SubOrder.findOne({
      _id: req.params.id,
      storeId: req.account.storeId,
    });
    if(!subOrder){
      res.json({ code: "error", message: "Không tìm thấy đơn hàng" });
      return;
    }
    if(subOrder.status != flow[next]){
      res.json({ code: "error", message: "Đơn hàng không ở trạng thái phù hợp" });
      return;
    }

    subOrder.status = next;
    const now = new Date();
    if(next == "shipping") subOrder.shippedAt = now;
    if(next == "delivered") subOrder.deliveredAt = now;
    if(next == "cancelled"){
      subOrder.cancelledAt = now;
      subOrder.cancelledBy = "seller";
      subOrder.cancelReason = req.body.reason || "Người bán hủy đơn";
      // Tra lai hang ve kho
      for (const item of subOrder.items) {
        await Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity, sold: -item.quantity } });
      }
    }
    subOrder.statusHistory.push({ status: next, by: "seller", at: now });
    await subOrder.save();

    res.json({ code: "success", message: "Cập nhật đơn hàng thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}
