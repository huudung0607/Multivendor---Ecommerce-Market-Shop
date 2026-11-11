module.exports.users = async(req, res) =>{
  res.render("admin/page/users.pug", {
    pageTitle: "Trang Người Dùng",
  })
}