const User = require("../../models/user.model");
const paginationHelper = require("../../helpers/pagination.helper");

module.exports.users = async(req, res) =>{
  const find = { deleted: false };
  if(req.query.role) find.role = req.query.role;
  if(req.query.status) find.status = req.query.status;
  if(req.query.keyword){
    const regex = new RegExp(req.query.keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    find.$or = [{ fullName: regex }, { email: regex }, { phone: regex }];
  }

  const total = await User.countDocuments(find);
  const pagination = paginationHelper(req.query, total);
  const userList = await User.find(find)
    .sort({ createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  // Dem so luong cho cac tab
  const count = {
    all: await User.countDocuments({ deleted: false }),
    buyer: await User.countDocuments({ deleted: false, role: "buyer" }),
    seller: await User.countDocuments({ deleted: false, role: "seller" }),
    admin: await User.countDocuments({ deleted: false, role: "admin" }),
    pendingAdmin: await User.countDocuments({ deleted: false, role: "admin", status: "pending" }),
  };

  res.render("admin/page/users.pug", {
    pageTitle: "Trang Người Dùng",
    userList: userList,
    count: count,
    pagination: pagination,
    query: req.query,
  })
}

module.exports.create = async(req, res) => {
  try{
    const { fullName, email, phone, role, password } = req.body;
    if(!fullName || !email || !password || !["buyer", "seller", "admin"].includes(role)){
      res.json({ code: "error", message: "Vui lòng nhập đầy đủ thông tin" });
      return;
    }
    if(password.length < 8){
      res.json({ code: "error", message: "Mật khẩu phải có ít nhất 8 ký tự" });
      return;
    }
    // Chi admin cao nhat moi duoc tao admin
    if(role == "admin" && !req.account.isSuperAdmin){
      res.json({ code: "error", message: "Chỉ admin cao nhất mới được tạo tài khoản admin" });
      return;
    }

    const exist = await User.findOne({ email: email, deleted: false });
    if(exist){
      res.json({ code: "error", message: "Email đã được sử dụng" });
      return;
    }

    const newRecord = new User({
      fullName: fullName,
      email: email,
      phone: phone || undefined,
      passwordHash: password,
      role: role,
      emailVerified: true,
    });
    await newRecord.save();

    res.json({ code: "success", message: "Tạo tài khoản thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

// Doi trang thai: active (duyet / mo khoa) hoac locked (khoa)
module.exports.changeStatus = async(req, res) => {
  try{
    const status = req.params.status;
    if(!["active", "locked"].includes(status)){
      res.json({ code: "error", message: "Trạng thái không hợp lệ" });
      return;
    }

    const user = await User.findOne({ _id: req.params.id, deleted: false });
    if(!user){
      res.json({ code: "error", message: "Không tìm thấy người dùng" });
      return;
    }
    if(user.id == req.account.id){
      res.json({ code: "error", message: "Không thể tự thay đổi tài khoản của mình" });
      return;
    }
    // Chi admin cao nhat duoc duyet / khoa admin khac
    if(user.role == "admin" && !req.account.isSuperAdmin){
      res.json({ code: "error", message: "Chỉ admin cao nhất mới được duyệt hoặc khóa tài khoản admin" });
      return;
    }
    if(user.isSuperAdmin){
      res.json({ code: "error", message: "Không thể khóa admin cao nhất" });
      return;
    }

    user.status = status;
    await user.save();

    res.json({ code: "success", message: "Cập nhật trạng thái thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.delete = async(req, res) => {
  try{
    const user = await User.findOne({ _id: req.params.id, deleted: false });
    if(!user){
      res.json({ code: "error", message: "Không tìm thấy người dùng" });
      return;
    }
    if(user.id == req.account.id || user.isSuperAdmin){
      res.json({ code: "error", message: "Không thể xóa tài khoản này" });
      return;
    }
    if(user.role == "admin" && !req.account.isSuperAdmin){
      res.json({ code: "error", message: "Chỉ admin cao nhất mới được xóa tài khoản admin" });
      return;
    }

    // Xoa mem, van giu du lieu trong DB
    await user.softDelete();

    res.json({ code: "success", message: "Xóa người dùng thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}
