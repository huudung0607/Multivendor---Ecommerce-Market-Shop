const Banner = require("../../models/banner.model");

module.exports.banners = async(req, res) => {
  const bannerList = await Banner.find({}).sort({ order: 1, createdAt: -1 });

  res.render("admin/page/banners.pug", {
    pageTitle: "Trang Banner",
    bannerList: bannerList,
  })
}

// Co id thi sua, khong co id thi tao moi
module.exports.save = async(req, res) => {
  try{
    const { id, title, link, order } = req.body;
    if(!title || !title.trim()){
      res.json({ code: "error", message: "Vui lòng nhập tiêu đề banner" });
      return;
    }

    const data = {
      title: title.trim(),
      link: link,
      order: Number(order) || 0,
      active: req.body.active != "false",
    };
    if(req.body.image) data.image = req.body.image;

    if(id){
      await Banner.updateOne({ _id: id }, data);
    } else {
      if(!data.image){
        res.json({ code: "error", message: "Vui lòng chọn ảnh banner" });
        return;
      }
      await Banner.create(data);
    }

    res.json({ code: "success", message: "Lưu banner thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.toggleActive = async(req, res) => {
  try{
    const banner = await Banner.findById(req.params.id);
    if(!banner){
      res.json({ code: "error", message: "Không tìm thấy banner" });
      return;
    }
    banner.active = !banner.active;
    await banner.save();
    res.json({ code: "success", message: "Cập nhật hiển thị thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.delete = async(req, res) => {
  try{
    await Banner.deleteOne({ _id: req.params.id });
    res.json({ code: "success", message: "Xóa banner thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}
