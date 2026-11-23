const Cart = require("../../models/cart.model");
const Product = require("../../models/product.model");
const cartHelper = require("../../helpers/cart.helper");
const voucherHelper = require("../../helpers/voucher.helper");

module.exports.cart = async(req, res) => {
  const cart = await Cart.findOne({ userId: req.account.id });
  const result = await cartHelper.buildGroups(cart ? cart.items : []);

  res.render("client/page/cart.pug", {
    pageTitle: "Giỏ Hàng",
    groups: result.groups,
    freeShipFrom: cartHelper.FREE_SHIP_FROM,
    shipFee: cartHelper.SHIP_FEE,
  })
}

module.exports.add = async(req, res) => {
  try{
    const quantity = parseInt(req.body.quantity) || 1;
    if(quantity < 1){
      res.json({ code: "error", message: "Số lượng không hợp lệ" });
      return;
    }

    const product = await Product.findOne({ _id: req.body.productId, status: "active", deleted: false });
    if(!product){
      res.json({ code: "error", message: "Sản phẩm không còn được bán" });
      return;
    }

    // San pham co phan loai thi bat buoc chon
    let variantId = null;
    let stock = product.stock;
    if(product.variants.length > 0){
      const variant = product.variants.id(req.body.variantId);
      if(!variant){
        res.json({ code: "error", message: "Vui lòng chọn phân loại" });
        return;
      }
      variantId = variant.id;
      stock = variant.stock;
    }

    let cart = await Cart.findOne({ userId: req.account.id });
    if(!cart){
      cart = new Cart({ userId: req.account.id, items: [] });
    }

    const exist = cart.items.find((item) => item.productId.equals(product.id) && String(item.variantId || "") == String(variantId || ""));
    const newQuantity = (exist ? exist.quantity : 0) + quantity;
    if(newQuantity > stock){
      res.json({ code: "error", message: `Chỉ còn ${stock} sản phẩm trong kho` });
      return;
    }

    if(exist){
      exist.quantity = newQuantity;
    } else {
      cart.items.push({
        productId: product.id,
        storeId: product.storeId,
        variantId: variantId,
        quantity: quantity,
      });
    }
    await cart.save();

    // Tim lai muc vua them de tra ve id (dung cho nut Mua ngay)
    const addedItem = cart.items.find((item) => item.productId.equals(product.id) && String(item.variantId || "") == String(variantId || ""));

    res.json({ code: "success", message: "Đã thêm vào giỏ hàng", cartCount: cart.items.length, itemId: addedItem.id });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.updateQuantity = async(req, res) => {
  try{
    const quantity = parseInt(req.body.quantity);
    if(!quantity || quantity < 1){
      res.json({ code: "error", message: "Số lượng không hợp lệ" });
      return;
    }

    const cart = await Cart.findOne({ userId: req.account.id });
    const item = cart ? cart.items.id(req.params.itemId) : null;
    if(!item){
      res.json({ code: "error", message: "Không tìm thấy sản phẩm trong giỏ" });
      return;
    }

    const product = await Product.findOne({ _id: item.productId, status: "active", deleted: false });
    const variant = product && item.variantId ? product.variants.id(item.variantId) : null;
    const stock = variant ? variant.stock : (product ? product.stock : 0);
    if(quantity > stock){
      res.json({ code: "error", message: `Chỉ còn ${stock} sản phẩm trong kho` });
      return;
    }

    item.quantity = quantity;
    await cart.save();

    res.json({ code: "success", message: "Cập nhật giỏ hàng thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.remove = async(req, res) => {
  try{
    await Cart.updateOne({ userId: req.account.id }, { $pull: { items: { _id: req.params.itemId } } });
    res.json({ code: "success", message: "Đã xóa khỏi giỏ hàng" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

// Kiem tra ma giam gia cho cac muc dang duoc chon trong gio
module.exports.checkVoucher = async(req, res) => {
  try{
    const itemIds = Array.isArray(req.body.items) ? req.body.items : [];
    const cart = await Cart.findOne({ userId: req.account.id });
    const selected = cart ? cart.items.filter((item) => itemIds.includes(item.id)) : [];
    const result = await cartHelper.buildGroups(selected);

    const voucher = await voucherHelper.applyVoucher(req.body.code, req.account.id, result.subtotal, result.shippingFee);
    if(!voucher.ok){
      res.json({ code: "error", message: voucher.message });
      return;
    }

    res.json({
      code: "success",
      message: "Áp dụng mã giảm giá thành công",
      discount: voucher.discount,
      shipDiscount: voucher.shipDiscount,
    });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}
