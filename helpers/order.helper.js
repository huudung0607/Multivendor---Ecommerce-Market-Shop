const Order = require("../models/order.model");
const SubOrder = require("../models/sub-order.model");
const Product = require("../models/product.model");

// Doi trang thai bang 1 lenh duy nhat: 2 request cung luc thi chi 1 cai thanh cong
// Tra ve don con sau khi doi, hoac null neu khong con o trang thai "from"
module.exports.changeStatus = (filter, from, to, by, data) => {
  const now = new Date();
  return SubOrder.findOneAndUpdate(
    { ...filter, status: from },
    { $set: { status: to, ...data }, $push: { statusHistory: { status: to, by: by, at: now } } },
    { returnDocument: "after" }
  );
}

// Sau khi 1 don con bi huy: tra hang ve kho (ca phan loai), huy don tong neu khong con don con nao
module.exports.afterCancel = async(subOrder) => {
  for (const item of subOrder.items) {
    const update = { $inc: { stock: item.quantity, sold: -item.quantity } };
    const filter = { _id: item.productId };
    if(item.variantId){
      filter["variants._id"] = item.variantId;
      update.$inc["variants.$.stock"] = item.quantity;
    }
    await Product.updateOne(filter, update);
  }

  const remain = await SubOrder.countDocuments({ orderId: subOrder.orderId, status: { $ne: "cancelled" } });
  if(remain == 0){
    await Order.updateOne({ _id: subOrder.orderId }, { status: "cancelled" });
  }
}
