const Store = require("../models/store.model");

// Id cac gian hang dang hoat dong, dung de an san pham cua shop bi khoa khoi trang khach
module.exports.getActiveStoreIds = async() => {
  const storeList = await Store.find({ status: "active", deleted: false }).select("_id");
  return storeList.map((store) => store.id);
}
