const Voucher = require("../../models/voucher.model");
const paginationHelper = require("../../helpers/pagination.helper");

module.exports.vouchers = async(req, res) => {
  // Admin chi quan ly voucher toan san
  const find = { scope: "platform" };
  if(req.query.keyword){
    find.code = new RegExp(req.query.keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  }

  const total = await Voucher.countDocuments(find);
  const pagination = paginationHelper(req.query, total);
  const voucherList = await Voucher.find(find)
    .sort({ createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  res.render("admin/page/vouchers.pug", {
    pageTitle: "Trang Voucher",
    voucherList: voucherList,
    pagination: pagination,
    query: req.query,
  })
}

// Co id thi sua, khong co id thi tao moi
module.exports.save = async(req, res) => {
  try{
    const { id, code, type } = req.body;
    if(!code || !code.trim()){
      res.json({ code: "error", message: "Vui lòng nhập mã voucher" });
      return;
    }
    if(!["percent", "fixed", "free_ship"].includes(type)){
      res.json({ code: "error", message: "Loại giảm không hợp lệ" });
      return;
    }
    const value = Number(req.body.value) || 0;
    if(type == "percent" && (value < 1 || value > 100)){
      res.json({ code: "error", message: "Phần trăm giảm phải từ 1 đến 100" });
      return;
    }
    if(type == "fixed" && value < 1000){
      res.json({ code: "error", message: "Số tiền giảm tối thiểu 1.000đ" });
      return;
    }
    if(req.body.startAt && req.body.endAt && req.body.endAt < req.body.startAt){
      res.json({ code: "error", message: "Ngày kết thúc phải sau ngày bắt đầu" });
      return;
    }

    const data = {
      code: code.trim(),
      type: type,
      value: value,
      maxDiscount: Number(req.body.maxDiscount) || undefined,
      minOrderValue: Number(req.body.minOrderValue) || 0,
      usageLimit: Number(req.body.usageLimit) || undefined,
      startAt: req.body.startAt || undefined,
      endAt: req.body.endAt ? new Date(req.body.endAt + "T23:59:59") : undefined,
      scope: "platform",
      createdBy: req.account.id,
    };

    if(id){
      await Voucher.updateOne({ _id: id }, data);
    } else {
      await Voucher.create(data);
    }

    res.json({ code: "success", message: "Lưu voucher thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ hoặc mã đã tồn tại" });
  }
}

module.exports.toggleActive = async(req, res) => {
  try{
    const voucher = await Voucher.findById(req.params.id);
    if(!voucher){
      res.json({ code: "error", message: "Không tìm thấy voucher" });
      return;
    }
    voucher.active = !voucher.active;
    await voucher.save();
    res.json({ code: "success", message: "Cập nhật trạng thái thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.delete = async(req, res) => {
  try{
    await Voucher.deleteOne({ _id: req.params.id });
    res.json({ code: "success", message: "Xóa voucher thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}
