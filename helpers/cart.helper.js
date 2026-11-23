const Product = require("../models/product.model");

const FREE_SHIP_FROM = 299000; // mien phi van chuyen tu 299.000d moi gian hang
const SHIP_FEE = 22000;

module.exports.FREE_SHIP_FROM = FREE_SHIP_FROM;
module.exports.SHIP_FEE = SHIP_FEE;

module.exports.calcShipping = (subtotal) => {
  return subtotal >= FREE_SHIP_FROM ? 0 : SHIP_FEE;
}

// Gom cac muc trong gio theo gian hang va tinh gia theo du lieu that trong DB
// cartItems: mang item cua Cart. Tra ve { groups, subtotal, shippingFee, hasError }
module.exports.buildGroups = async(cartItems) => {
  const productList = await Product.find({
    _id: { $in: cartItems.map((item) => item.productId) },
  }).populate("storeId", "name slug logo status commissionRate");

  const productMap = {};
  productList.forEach((product) => {
    productMap[product.id] = product;
  });

  const groupMap = {};
  let hasError = false;

  for (const cartItem of cartItems) {
    const product = productMap[cartItem.productId];

    let error = null;
    let variant = null;
    let unitPrice = 0;
    let stock = 0;

    if(!product || product.deleted || product.status != "active" || !product.storeId || product.storeId.status != "active"){
      error = "Sản phẩm không còn được bán";
    } else {
      if(cartItem.variantId){
        variant = product.variants.id(cartItem.variantId);
        if(!variant) error = "Phân loại không còn tồn tại";
      }
      unitPrice = variant && variant.price ? variant.price : product.price;
      stock = variant ? variant.stock : product.stock;
      if(!error && stock < 1) error = "Sản phẩm đã hết hàng";
      else if(!error && cartItem.quantity > stock) error = `Chỉ còn ${stock} sản phẩm`;
    }

    if(error) hasError = true;

    // San pham loi van hien trong gio nhung gom vao nhom "unknown"
    const store = product && product.storeId ? product.storeId : null;
    const key = store ? store.id : "unknown";
    if(!groupMap[key]){
      groupMap[key] = { store: store, items: [], subtotal: 0, shippingFee: 0 };
    }

    const lineTotal = error ? 0 : unitPrice * cartItem.quantity;
    groupMap[key].items.push({
      cartItemId: cartItem.id,
      product: product,
      variant: variant,
      quantity: cartItem.quantity,
      unitPrice: unitPrice,
      lineTotal: lineTotal,
      stock: stock,
      error: error,
    });
    groupMap[key].subtotal += lineTotal;
  }

  const groups = Object.values(groupMap);
  let subtotal = 0;
  let shippingFee = 0;
  groups.forEach((group) => {
    group.shippingFee = group.subtotal > 0 ? module.exports.calcShipping(group.subtotal) : 0;
    subtotal += group.subtotal;
    shippingFee += group.shippingFee;
  });

  return { groups, subtotal, shippingFee, hasError };
}
