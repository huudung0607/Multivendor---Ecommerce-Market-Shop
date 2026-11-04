module.exports.home = async(req, res) =>{
  res.render("client/page/home.pug", {
    pageTitle: "Trang chủ",
  });
}