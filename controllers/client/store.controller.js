const Store = require("../../models/store.model");
const Product = require("../../models/product.model");
const Voucher = require("../../models/voucher.model");
const paginationHelper = require("../../helpers/pagination.helper");

module.exports.store = async(req, res) => {
  const store = await Store.findOne({ slug: req.params.slug, status: "active", deleted: false });
  if(!store){
    res.status(404).render("client/page/error404.pug", {
      pageTitle: "Không tìm thấy gian hàng",
    });
    return;
  }

  const find = { storeId: store.id, status: "active", deleted: false };
  const sortMap = { hot: { sold: -1 }, new: { createdAt: -1 }, "price-asc": { price: 1 } };
  const sort = req.query.sort;

  const total = await Product.countDocuments(find);
  const pagination = paginationHelper(req.query, total, 12);
  const productList = await Product.find(find)
    .populate("storeId", "name slug")
    .sort(sortMap[sort] || { createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  const now = new Date();
  const voucherList = await Voucher.find({
    scope: "store",
    storeId: store.id,
    active: true,
    $or: [{ endAt: null }, { endAt: { $gte: now } }],
  }).limit(3);

  res.render("client/page/store.pug", {
    pageTitle: store.name,
    store: store,
    productList: productList,
    productTotal: total,
    voucherList: voucherList,
    pagination: pagination,
    sort: sort || "all",
  })
}
