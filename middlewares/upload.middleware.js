const multer = require("multer");
const cloudinary = require("../configs/cloudinary.config");

// Luu file tam trong RAM roi day thang len cloudinary
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // toi da 5MB
  fileFilter: (req, file, cb) => {
    if(!file.mimetype.startsWith("image/")){
      return cb(new Error("Chỉ cho phép tải lên file ảnh"));
    }
    cb(null, true);
  },
});

const uploadToCloud = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: folder },
      (error, result) => {
        if(error) reject(error);
        else resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

// Dung: router.post("/", uploadMiddleware.uploadSingle("avatar", "avatars"), controller.xxx)
// Sau khi upload xong, link anh nam o req.body[fieldName]
module.exports.uploadSingle = (fieldName, folder) => {
  return [
    (req, res, next) => {
      upload.single(fieldName)(req, res, (error) => {
        if(error){
          res.json({
            code: "error",
            message: error.code == "LIMIT_FILE_SIZE" ? "Ảnh tối đa 5MB" : error.message,
          });
          return;
        }
        next();
      });
    },
    async(req, res, next) => {
      try{
        if(req.file){
          req.body[fieldName] = await uploadToCloud(req.file.buffer, folder);
        }
        next();
      } catch(error){
        console.log(error);
        res.json({
          code: "error",
          message: "Tải ảnh lên thất bại",
        });
      }
    },
  ];
}

// Upload nhieu anh: link nam trong req.body[fieldName] (mang)
module.exports.uploadMultiple = (fieldName, folder, max = 8) => {
  return [
    (req, res, next) => {
      upload.array(fieldName, max)(req, res, (error) => {
        if(error){
          res.json({
            code: "error",
            message: error.code == "LIMIT_FILE_SIZE" ? "Ảnh tối đa 5MB" : error.message,
          });
          return;
        }
        next();
      });
    },
    async(req, res, next) => {
      try{
        req.body[fieldName] = [];
        for (const file of req.files) {
          req.body[fieldName].push(await uploadToCloud(file.buffer, folder));
        }
        next();
      } catch(error){
        console.log(error);
        res.json({
          code: "error",
          message: "Tải ảnh lên thất bại",
        });
      }
    },
  ];
}

// Form khong co anh nhung gui bang FormData (multipart)
module.exports.parseForm = multer().none();
