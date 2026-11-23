const Category = require("../../models/category.model");
const Product = require("../../models/product.model");

module.exports.categories = async(req, res) => {
  const categoryList = await Category.find({}).sort({ position: 1, createdAt: 1 });

  // Dem san pham theo danh muc
  const countList = await Product.aggregate([
    { $match: { deleted: false } },
    { $group: { _id: "$categoryId", total: { $sum: 1 } } },
  ]);
  const productCount = {};
  countList.forEach((item) => {
    productCount[item._id] = item.total;
  });

  const rootList = categoryList.filter((item) => !item.parentId);
  const childMap = {};
  categoryList.forEach((item) => {
    if(item.parentId){
      if(!childMap[item.parentId]) childMap[item.parentId] = [];
      childMap[item.parentId].push(item);
    }
  });

  res.render("admin/page/categories.pug", {
    pageTitle: "Trang Danh Mục",
    rootList: rootList,
    childMap: childMap,
    productCount: productCount,
  })
}

// Co id thi sua, khong co id thi tao moi
module.exports.save = async(req, res) => {
  try{
    const { id, name, icon, position } = req.body;
    if(!name || !name.trim()){
      res.json({ code: "error", message: "Vui lòng nhập tên danh mục" });
      return;
    }

    const data = {
      name: name.trim(),
      icon: icon,
      position: Number(position) || 0,
      parentId: req.body.parentId || null,
    };
    if(req.body.image) data.image = req.body.image;

    if(id){
      // Khong cho chon chinh no lam cha, va danh muc cha chi 1 cap
      if(data.parentId == id){
        res.json({ code: "error", message: "Danh mục không thể là cha của chính nó" });
        return;
      }
      const hasChild = await Category.exists({ parentId: id });
      if(hasChild && data.parentId){
        res.json({ code: "error", message: "Danh mục đang có danh mục con nên không thể làm danh mục con" });
        return;
      }
      // Dung save de plugin slug cap nhat lai slug
      const category = await Category.findById(id);
      if(!category){
        res.json({ code: "error", message: "Không tìm thấy danh mục" });
        return;
      }
      category.set(data);
      await category.save();
    } else {
      await Category.create(data);
    }

    res.json({ code: "success", message: "Lưu danh mục thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ hoặc tên đã tồn tại" });
  }
}

module.exports.toggleActive = async(req, res) => {
  try{
    const category = await Category.findById(req.params.id);
    if(!category){
      res.json({ code: "error", message: "Không tìm thấy danh mục" });
      return;
    }
    category.active = !category.active;
    await category.save();
    res.json({ code: "success", message: "Cập nhật hiển thị thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.delete = async(req, res) => {
  try{
    const hasChild = await Category.exists({ parentId: req.params.id });
    if(hasChild){
      res.json({ code: "error", message: "Hãy xóa danh mục con trước" });
      return;
    }
    const hasProduct = await Product.exists({ categoryId: req.params.id, deleted: false });
    if(hasProduct){
      res.json({ code: "error", message: "Danh mục đang có sản phẩm, không thể xóa" });
      return;
    }
    await Category.deleteOne({ _id: req.params.id });
    res.json({ code: "success", message: "Xóa danh mục thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}
