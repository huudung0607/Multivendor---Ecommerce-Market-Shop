const Joi = require("joi");

const otpRule = Joi.string()
  .required()
  .pattern(/^\d{6}$/)
  .messages({
    "string.empty": "Vui lòng nhập mã OTP!",
    "any.required": "Vui lòng nhập mã OTP!",
    "string.pattern.base": "Mã OTP gồm 6 chữ số!",
  });

const passwordRule = Joi.string()
      .required()
      .min(8)
      .custom((value, helpers) => {
        if (!/[A-Z]/.test(value)) {
          return helpers.error('pass.upper');
        }
        if (!/[a-z]/.test(value)) {
          return helpers.error('pass.lower');
        }
        if (!/\d/.test(value)) {
          return helpers.error('pass.number');
        }
        if (!/[^a-zA-Z0-9\s]/.test(value)) {
          return helpers.error('pass.special');
        }
        return value;
      })
      .messages({
        "string.empty": "Vui lòng nhập mật khẩu của bạn!",
        "string.min": "Mật khẩu phải có ít nhất 8 ký tự!",
        "pass.upper": "Mật khẩu phải có ít nhất một chữ cái viết hoa!",
        "pass.lower": "Mật khẩu phải có ít nhất một chữ cái viết thường!",
        "pass.number": "Mật khẩu phải có ít nhất một chữ số!",
        "pass.special": "Mật khẩu phải có ít nhất một ký tự đặc biệt!",
      });

module.exports.loginPost = async(req, res, next) => {
  const schema = Joi.object({
    email: Joi.string()
      .required()
      .email()
      .messages({
        "string.empty": "Vui lòng nhập email của bạn!",
        "string.email": "Email không đúng định dạng!",
      }),
    password: Joi.string()
      .required()
  });

  const { error } = schema.validate(req.body);

  if(error) {
    const errorMessage = error.details[0].message;
    res.json({
      code: "error",
      message: errorMessage
    })
    return;
  }
  next();
}


module.exports.signupPost = async(req, res, next) =>{
  const schema = Joi.object({
    fullName: Joi.string()
      .required()
      .messages({
        "string.empty": "Vui lòng nhập họ tên của bạn!",
        "any.required": "Vui lòng nhập họ tên của bạn!",
      }),
    email: Joi.string()
      .required()
      .email()
      .messages({
        "string.empty": "Vui lòng nhập email của bạn!",
        "string.email": "Email không đúng định dạng!",
      }),
    password: passwordRule,
    otp: otpRule,
  });

  const { error } = schema.validate(req.body);

  if(error) {
    const errorMessage = error.details[0].message;
    res.json({
      code: "error",
      message: errorMessage
    })
    return;
  }

  next();
}

module.exports.sendOtpPost = async(req, res, next) => {
  const schema = Joi.object({
    email: Joi.string()
      .required()
      .email()
      .messages({
        "string.empty": "Vui lòng nhập email của bạn!",
        "string.email": "Email không đúng định dạng!",
      }),
  });

  const { error } = schema.validate(req.body);

  if(error) {
    res.json({
      code: "error",
      message: error.details[0].message
    })
    return;
  }
  next();
}

module.exports.resetPasswordPost = async(req, res, next) => {
  const schema = Joi.object({
    email: Joi.string()
      .required()
      .email()
      .messages({
        "string.empty": "Vui lòng nhập email của bạn!",
        "string.email": "Email không đúng định dạng!",
      }),
    otp: otpRule,
    password: passwordRule,
  });

  const { error } = schema.validate(req.body);

  if(error) {
    res.json({
      code: "error",
      message: error.details[0].message
    })
    return;
  }
  next();
}
