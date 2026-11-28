// ===== account =====
const getHashNavAccount = document.querySelector("[data-hash-nav]");
if (getHashNavAccount) {
  const getMenuAccount = getHashNavAccount.querySelectorAll(".inner-item");
  const panelList = document.querySelectorAll(".section-19 .panel");
  if (getMenuAccount.length > 0) {
    getMenuAccount.forEach((item) => {
      item.addEventListener("click", () => {
        const dataP = item.getAttribute("data-p");
        panelList.forEach((panel) => {
          if (dataP == panel.getAttribute("data-panel-id")) {
            panel.removeAttribute("hidden");
          } else panel.setAttribute("hidden", "");
        });
      });
    });
  }
}

// ===== cart =====
// Button checked
const buttonCheckedAll = document.querySelector(
  ".section-14 .cart-head .check input[type='checkbox']",
);
const buttonCheckGroupList = document.querySelectorAll(
  ".section-14 .cart-group .check input[type='checkbox']",
);
const buttonCheckRowList = document.querySelectorAll(
  ".section-14 .cart-row input[type='checkbox']",
);

if (buttonCheckGroupList.length > 0) {
  buttonCheckGroupList.forEach((item) => {
    item.addEventListener("change", (input) => {
      const getRow = item.closest(".cart-group");
      const getRowList = getRow.querySelectorAll(
        ".cart-row input[type='checkbox']",
      );
      getRowList.forEach((x) => {
        x.checked = item.checked;
      });
    });
  });
}

if (buttonCheckedAll) {
  buttonCheckedAll.addEventListener("change", () => {
    buttonCheckGroupList.forEach((item) => {
      item.checked = buttonCheckedAll.checked;
    });
    buttonCheckRowList.forEach((item) => {
      item.checked = buttonCheckedAll.checked;
    });
  });
}
// End Button checked

//Voucher Hint
const buttonVoucherHint = document.querySelectorAll(
  ".section-14 .voucher-hint button",
);
const getInputVoucher = document.querySelector(
  ".section-14 .voucher-row input",
);
if (buttonVoucherHint.length > 0 && getInputVoucher) {
  buttonVoucherHint.forEach((item) => {
    item.addEventListener("click", () => {
      getInputVoucher.value = item.innerHTML;
    });
  });
}
//End Voucher Hint

// ===== index =====
if (
  typeof Swiper !== "undefined" &&
  document.querySelector(".swiperSection1")
) {
  var swiperSection1 = new Swiper(".swiperSection1", {
    slidesPerView: 1,
    rewind: true,
    speed: 600,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false,
      pauseOnMouseEnter: true,
    },
    pagination: {
      el: ".hero-dots",
      clickable: true,
      bulletClass: "hero-bullet",
      bulletActiveClass: "is-active",
      renderBullet: function (index, className) {
        return (
          '<button type="button" class="' +
          className +
          '" aria-label="Banner ' +
          (index + 1) +
          '"></button>'
        );
      },
    },
    navigation: {
      nextEl: ".hero-next",
      prevEl: ".hero-prev",
    },
  });
}

// ===== login =====
const loginButton = document.querySelectorAll(".section-16 .auth-tabs button");
const authForm = document.querySelectorAll(".section-16 .auth-box .auth-form");
if (loginButton.length > 0) {
  loginButton.forEach((item) => {
    item.addEventListener("click", () => {
      loginButton.forEach((x) => {
        x.classList.remove("is-active");
      });
      item.classList.add("is-active");

      authForm.forEach((x) => {
        if (item.getAttribute("data-tab") != x.getAttribute("data-panel")) {
          x.setAttribute("hidden", "");
        } else x.removeAttribute("hidden");
      });
    });
  });
}

//show Password Login
const getPasswordToggleList = document.querySelectorAll(
  ".section-16 .auth-form .toggle-pass",
);
const getLoginInput = document.getElementById("l-pass");
const getRegisterInput = document.getElementById("r-pass");
const passwordLogin = getPasswordToggleList[0];
const passwordRegister = getPasswordToggleList[1];

if (passwordLogin && getLoginInput)
  passwordLogin.addEventListener("click", () => {
    if (getLoginInput.type == "password") {
      getLoginInput.type = "text";
    } else getLoginInput.type = "password";
  });

if (passwordRegister && getRegisterInput)
  passwordRegister.addEventListener("click", () => {
    if (getRegisterInput.type == "password") {
      getRegisterInput.type = "text";
    } else getRegisterInput.type = "password";
  });
//end show Password

// ===== product =====
const getAdjustButton = document.querySelectorAll(
  ".section-10 .stepper button",
);
const inputValue = document.querySelector(
  ".section-10 .stepper input[type='number']",
);
if (getAdjustButton.length > 0 && inputValue) {
  getAdjustButton.forEach((button) => {
    button.addEventListener("click", () => {
      let value = Number(inputValue.value);
      let max = Number(inputValue.max);
      let min = Number(inputValue.min);
      if (button.classList.contains("decrease")) {
        if (value == min) {
          value = min;
        } else {
          value -= 1;
        }
      } else if (button.classList.contains("increase")) {
        if (value == max) {
          value = max;
        } else {
          value += 1;
        }
      }
      inputValue.value = value;
    });
  });
}

// ===== seller.dashboard =====
const buttonList = document.querySelectorAll(
  ".section-21 .inner-menu-dashboard .inner-item",
);
const panelList = document.querySelectorAll(".section-21 .inner-wrap .panel");
if (buttonList.length > 0) {
  buttonList.forEach((item) => {
    item.addEventListener("click", () => {
      panelList.forEach((panel) => {
        if (
          item.getAttribute("data-p") == panel.getAttribute("data-panel-id")
        ) {
          panel.removeAttribute("hidden");
        } else panel.setAttribute("hidden", "");
      });
    });
  });
}

const postProduct = document.querySelector(
  ".section-21 .panel .sd-title .btn-primary",
);
const modal = document.querySelector(".modal");
const cancelModal = document.querySelector(".modal .modal-act button");
if (postProduct && modal && cancelModal) {
  postProduct.addEventListener("click", function () {
    modal.removeAttribute("hidden");
    cancelModal.addEventListener("click", () => {
      modal.setAttribute("hidden", "");
    });
  });
}

// ===== seller.register =====
const form = document.querySelector(".section-20 .reg-wrap #reg-form");
if (form) {
  const errBox = (selector) =>
    document.querySelector(selector).closest(".field").querySelector(".err");
  const validator = new JustValidate(form, {
    errorLabelStyle: { color: "var(--sale)", fontSize: "13px" },
  });

  validator
    .addField(
      "#s-name",
      [
        { rule: "required", errorMessage: "Vui lòng nhập tên gian hàng" },
        {
          rule: "minLength",
          value: 3,
          errorMessage: "Tên gian hàng cần ít nhất 3 ký tự",
        },
      ],
      { errorsContainer: errBox("#s-name") },
    )
    .addField(
      "#s-cat",
      [{ rule: "required", errorMessage: "Vui lòng chọn ngành hàng" }],
      { errorsContainer: errBox("#s-cat") },
    )
    .addField(
      "#s-city",
      [{ rule: "required", errorMessage: "Vui lòng chọn nơi gửi hàng" }],
      { errorsContainer: errBox("#s-city") },
    )

    .addField(
      "#s-owner",
      [
        {
          rule: "required",
          errorMessage: "Vui lòng nhập họ tên chủ gian hàng",
        },
        {
          rule: "minLength",
          value: 2,
          errorMessage: "Họ tên cần ít nhất 2 ký tự",
        },
      ],
      { errorsContainer: errBox("#s-owner") },
    )
    .addField(
      "#s-phone",
      [
        { rule: "required", errorMessage: "Vui lòng nhập số điện thoại" },
        {
          rule: "customRegexp",
          value: /^(0|\+84)\d{9}$/,
          errorMessage: "Số điện thoại không hợp lệ",
        },
      ],
      { errorsContainer: errBox("#s-phone") },
    )
    .addField(
      "#s-id",
      [
        { rule: "required", errorMessage: "Vui lòng nhập số CCCD" },
        {
          rule: "customRegexp",
          value: /^\d{12}$/,
          errorMessage: "CCCD gồm đúng 12 chữ số",
        },
      ],
      { errorsContainer: errBox("#s-id") },
    )

    .addField(
      "input[name='agree']",
      [
        {
          rule: "required",
          errorMessage: "Bạn cần đồng ý chính sách người bán",
        },
      ],
      { errorsContainer: errBox("input[name='agree']") },
    )

    .onSuccess(() => {
      const idImages = document.querySelector("#s-id-img");
      if (!idImages.files.length) {
        notyf.error("Vui lòng tải ảnh CCCD");
        return;
      }
      if (idImages.files.length > 2) {
        notyf.error("Chỉ được tải tối đa 2 ảnh CCCD");
        return;
      }
      callApi("/seller-register", "POST", new FormData(form));
    });

  const stepFields = [
    ["#s-name", "#s-cat", "#s-city"],
    ["#s-owner", "#s-phone", "#s-id"],
    ["input[name='agree']"],
  ];

  const steps = form.querySelectorAll(".reg-step");
  const progress = document.querySelectorAll(".section-20 .reg-progress li");
  const btnPrev = form.querySelector("[data-reg-prev]");
  const btnNext = form.querySelector("[data-reg-next]");
  let current = 0;

  const showStep = (index) => {
    current = index;
    steps.forEach((step, i) => (step.hidden = i !== current));
    progress.forEach((item, i) => {
      item.classList.toggle("is-now", i === current);
      item.classList.toggle("is-done", i < current);
    });
    btnPrev.hidden = current === 0;
    btnNext.textContent =
      current === steps.length - 1 ? "Tạo gian hàng" : "Tiếp tục";

    if (current === steps.length - 1) {
      form.querySelectorAll("[data-review]").forEach((item) => {
        item.textContent =
          form.elements[item.getAttribute("data-review")].value;
      });
    }
  };

  btnNext.addEventListener("click", async () => {
    const results = await Promise.all(
      stepFields[current].map((field) => validator.revalidateField(field)),
    );
    if (!results.every(Boolean)) return;

    if (current < steps.length - 1) showStep(current + 1);
    else form.requestSubmit();
  });

  btnPrev.addEventListener("click", () => showStep(current - 1));
}

// ===== store =====
const buttonFollow = document.querySelector("[data-follow]");
if (buttonFollow) {
  buttonFollow.addEventListener("click", () => {
    if (buttonFollow.classList.contains("follow")) {
      buttonFollow.classList.remove("follow");
      buttonFollow.innerHTML = "+ Theo dõi";
    } else {
      buttonFollow.classList.add("follow");
      buttonFollow.innerHTML = `<i class="fa-solid fa-check"></i>Đã theo dõi`;
    }
  });
}

//login Form
const loginForm = document.querySelector("#loginForm");
if (loginForm) {
  const validator = new JustValidate("#loginForm");
  validator
    .addField("#l-email", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập Email của bạn",
      },
      {
        rule: "email",
        errorMessage: "Định dạng Email không hợp lệ",
      },
    ])
    .addField("#l-pass", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập mật khẩu của bạn",
      },
    ])
    .onSuccess((event) => {
      const email = event.target.email.value;
      const password = event.target.password.value;

      const dataFinal = {
        email: email,
        password: password,
      };
      fetch("/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataFinal),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notyf.error(data.message);
          }
          if (data.code == "success") {
            drawNotyf(data);
            window.location.href = "/";
          }
        });
    });
}
// end login Form

// Register Form
const registerForm = document.querySelector("#registerForm");
if (registerForm) {
  const validator = new JustValidate("#registerForm");
  validator
    .addField("#r-name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập họ tên của bạn !",
      },
      {
        rule: "minLength",
        value: 5,
        errorMessage: "Vui lòng nhập đầy đủ họ tên !",
      },
      {
        rule: "maxLength",
        value: 50,
        errorMessage: "Tên quá dài !",
      },
    ])
    .addField("#r-email", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập Email của bạn",
      },
      {
        rule: "email",
        errorMessage: "Định dạng Email không hợp lệ",
      },
    ])
    .addField("#r-pass", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập mật khẩu",
      },
      {
        rule: "minLength",
        value: 8,
        errorMessage: "Mật khẩu phải tối thiểu 8 ký tự",
      },
      {
        rule: "maxLength",
        value: 64,
        errorMessage: "Mật khẩu tối đa 64 ký tự",
      },
      {
        rule: "customRegexp",
        value: /[A-Z]/,
        errorMessage: "Tối thiểu một chữ cái hoa",
      },
      {
        rule: "customRegexp",
        value: /[a-z]/,
        errorMessage: "Tối thiểu một chữ cái thường",
      },
      {
        rule: "customRegexp",
        value: /\d/,
        errorMessage: "Tối thiểu một chữ số",
      },
      {
        rule: "customRegexp",
        value: /[^A-Za-z0-9\s]/,
        errorMessage: "Tối thiểu một ký tự đặc biệt",
      },
    ])
    .addField("#r-confirm", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập lại mật khẩu",
      },
      {
        validator: (value, fields) => value === fields["#r-pass"].elem.value,
        errorMessage: "Mật khẩu nhập lại không khớp",
      },
    ])
    .addField("#r-otp", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập mã OTP",
      },
      {
        rule: "customRegexp",
        value: /^\d{6}$/,
        errorMessage: "Mã OTP gồm 6 chữ số",
      },
    ])
    .addField('#agree', [
      {
        rule: "required",
        errorMessage: "Vui lòng đọc điều khoản sử dụng",
      },
    ])
    .onSuccess((event) => {
      const fullName = event.target.name.value;
      const email = event.target.email.value;
      const password = event.target.password.value;
      const confirmPassword = event.target.confirmPassword.value;
      const agree = event.target.agree.checked;
      
      const dataFinal = {
        fullName: fullName,
        email: email,
        password: password,
        otp: event.target.otp.value,
      }
      fetch("/login/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataFinal),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notyf.error(data.message);
          }
          if (data.code == "success") {
            drawNotyf(data);
            window.location.href = "/";
          }
        });
    });
}
// End Register Form

// logOut
const getLogOutButton = document.querySelector(".section-19 .side-menu button");
if(getLogOutButton){
  getLogOutButton.addEventListener("click", () => {
    fetch("/account/logout", {
      method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
    })
      .then(res => res.json())
      .then(data => {
        if (data.code == "error") {
          notyf.error(data.message);
        }
        if (data.code == "success") {
          drawNotyf(data);
          window.location.href = "/";
        }
      })
  })
}
// End LogOut

// Gui ma OTP (dung chung cho dang ky va quen mat khau)
const sendOtp = (button, url, getEmail) => {
  button.addEventListener("click", () => {
    const email = getEmail();
    if(!email){
      notyf.error("Vui lòng nhập Email trước");
      return;
    }

    button.disabled = true;
    fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: email }),
    })
      .then(res => res.json())
      .then(data => {
        if(data.code == "error"){
          notyf.error(data.message);
          button.disabled = false;
        }
        if(data.code == "success"){
          notyf.success(data.message);
          // Dem nguoc 60 giay moi cho gui lai
          let second = 60;
          button.textContent = `Gửi lại (${second}s)`;
          const timer = setInterval(() => {
            second--;
            if(second <= 0){
              clearInterval(timer);
              button.textContent = "Gửi lại";
              button.disabled = false;
            } else button.textContent = `Gửi lại (${second}s)`;
          }, 1000);
        }
      });
  });
}

const buttonRegisterOtp = document.querySelector("#r-send-otp");
if(buttonRegisterOtp){
  sendOtp(buttonRegisterOtp, "/login/register/send-otp", () => document.querySelector("#r-email").value);
}

// Quen mat khau
const forgotForm = document.querySelector("#forgotForm");
if(forgotForm){
  sendOtp(document.querySelector("#f-send-otp"), "/login/forgot-password/send-otp", () => document.querySelector("#f-email").value);

  const validator = new JustValidate("#forgotForm");
  validator
    .addField("#f-email", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập Email của bạn",
      },
      {
        rule: "email",
        errorMessage: "Định dạng Email không hợp lệ",
      },
    ])
    .addField("#f-otp", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập mã OTP",
      },
      {
        rule: "customRegexp",
        value: /^\d{6}$/,
        errorMessage: "Mã OTP gồm 6 chữ số",
      },
    ])
    .addField("#f-pass", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập mật khẩu mới",
      },
      {
        rule: "minLength",
        value: 8,
        errorMessage: "Mật khẩu phải tối thiểu 8 ký tự",
      },
      {
        rule: "customRegexp",
        value: /[A-Z]/,
        errorMessage: "Tối thiểu một chữ cái hoa",
      },
      {
        rule: "customRegexp",
        value: /[a-z]/,
        errorMessage: "Tối thiểu một chữ cái thường",
      },
      {
        rule: "customRegexp",
        value: /\d/,
        errorMessage: "Tối thiểu một chữ số",
      },
      {
        rule: "customRegexp",
        value: /[^A-Za-z0-9\s]/,
        errorMessage: "Tối thiểu một ký tự đặc biệt",
      },
    ])
    .addField("#f-confirm", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập lại mật khẩu",
      },
      {
        validator: (value, fields) => value === fields["#f-pass"].elem.value,
        errorMessage: "Mật khẩu nhập lại không khớp",
      },
    ])
    .onSuccess((event) => {
      const dataFinal = {
        email: event.target.email.value,
        otp: event.target.otp.value,
        password: event.target.password.value,
      }
      fetch("/login/forgot-password/reset", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataFinal),
      })
        .then(res => res.json())
        .then(data => {
          if(data.code == "error"){
            notyf.error(data.message);
          }
          if(data.code == "success"){
            drawNotyf(data);
            window.location.href = "/login";
          }
        });
    });
}
// End quen mat khau


// ===== goi API dung chung =====
const callApi = (url, method, body, onSuccess) => {
  const options = { method: method };
  if (body instanceof FormData) {
    options.body = body;
  } else if (body) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }
  fetch(url, options)
    .then(res => res.json())
    .then(data => {
      if (data.code == "error") {
        notyf.error(data.message);
      }
      if (data.code == "success") {
        if (onSuccess) {
          notyf.success(data.message);
          onSuccess(data);
        } else {
          drawNotyf(data);
          window.location.reload();
        }
      }
    });
}

// Form co data-api: gui bang FormData (co the kem anh)
const getApiFormList = document.querySelectorAll("form[data-api]");
getApiFormList.forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    callApi(form.getAttribute("action"), form.getAttribute("data-method") || "POST", new FormData(form));
  });
});

// Nut co data-api-url: bam la goi API
const getApiButtonList = document.querySelectorAll("[data-api-url]");
getApiButtonList.forEach((button) => {
  button.addEventListener("click", () => {
    const message = button.getAttribute("data-confirm");
    if (message && !confirm(message)) return;
    callApi(button.getAttribute("data-api-url"), button.getAttribute("data-method") || "POST");
  });
});


// ===== them vao gio hang =====
// Goi API them gio, chua dang nhap thi chuyen sang trang dang nhap
const addToCart = (data, onSuccess) => {
  fetch("/cart/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(res => {
      // Chua dang nhap: server chuyen huong ve trang login
      if (res.redirected && res.url.includes("/login")) {
        window.location.href = "/login";
        return null;
      }
      return res.json();
    })
    .then(result => {
      if (!result) return;
      if (result.code == "error") {
        notyf.error(result.message);
      }
      if (result.code == "success") {
        notyf.success(result.message);
        const getCartNumber = document.querySelector(".inner-cart .inner-number");
        if (getCartNumber) getCartNumber.textContent = result.cartCount;
        if (onSuccess) onSuccess(result);
      }
    });
}

// Nut gio hang tren the san pham
const getAddCartButtonList = document.querySelectorAll("[data-add-cart]");
getAddCartButtonList.forEach((button) => {
  button.addEventListener("click", () => {
    addToCart({ productId: button.getAttribute("data-add-cart"), quantity: 1 });
  });
});

// ===== trang chi tiet san pham =====
const getAddCartForm = document.querySelector("#add-cart-form");
if (getAddCartForm) {
  const getFormData = () => {
    const variant = getAddCartForm.querySelector("input[name='variantId']:checked");
    return {
      productId: getAddCartForm.elements.productId.value,
      variantId: variant ? variant.value : undefined,
      quantity: Number(getAddCartForm.elements.quantity.value),
    };
  };

  getAddCartForm.querySelector("[data-add-cart-form]").addEventListener("click", () => {
    addToCart(getFormData());
  });

  getAddCartForm.querySelector("[data-buy-now]").addEventListener("click", () => {
    addToCart(getFormData(), (result) => {
      window.location.href = `/checkout?items=${result.itemId}`;
    });
  });

  // Doi anh lon khi bam anh nho
  const getBigImage = document.querySelector("#pd-big-img");
  const getThumbButtonList = document.querySelectorAll(".pd-thumbs button");
  getThumbButtonList.forEach((button) => {
    button.addEventListener("click", () => {
      getBigImage.src = button.getAttribute("data-big-image");
      getThumbButtonList.forEach((x) => x.classList.remove("is-active"));
      button.classList.add("is-active");
    });
  });
}

// Tab mo ta / thong so / danh gia
const getProductTabList = document.querySelectorAll(".section-12 .tabs button");
const getProductPanelList = document.querySelectorAll(".section-12 .pd-panel");
getProductTabList.forEach((button) => {
  button.addEventListener("click", () => {
    getProductTabList.forEach((x) => x.classList.remove("is-active"));
    button.classList.add("is-active");
    getProductPanelList.forEach((panel) => {
      if (panel.getAttribute("data-panel") == button.getAttribute("data-tab")) {
        panel.removeAttribute("hidden");
      } else panel.setAttribute("hidden", "");
    });
  });
});

// ===== gio hang =====
const cartRoot = document.querySelector(".section-14 .cart-root");
if (cartRoot) {
  const freeShipFrom = Number(cartRoot.getAttribute("data-free-ship"));
  const shipFee = Number(cartRoot.getAttribute("data-ship-fee"));
  const formatPrice = (price) => price.toLocaleString("vi-VN") + "đ";
  const getSum = (name) => cartRoot.querySelector(`[data-sum="${name}"]`);
  let voucherCode = "";
  let voucherDiscount = 0;
  let voucherShipDiscount = 0;

  const getSelectedIdList = () => {
    const list = [];
    cartRoot.querySelectorAll(".cart-row").forEach((row) => {
      if (row.querySelector("[data-check-row]").checked) list.push(row.getAttribute("data-id"));
    });
    return list;
  };

  // Tinh lai tong tien theo cac dong dang duoc chon
  const recalc = () => {
    let sub = 0;
    let ship = 0;
    let count = 0;
    cartRoot.querySelectorAll(".cart-group").forEach((group) => {
      let groupSub = 0;
      group.querySelectorAll(".cart-row").forEach((row) => {
        const quantityInput = row.querySelector(".stepper input");
        // Dong loi (het hang, ngung ban) khong co o so luong
        if (!quantityInput) return;
        const quantity = Number(quantityInput.value);
        const price = Number(row.getAttribute("data-price"));
        row.querySelector(".inner-line-total").textContent = formatPrice(price * quantity);
        if (row.querySelector("[data-check-row]").checked) {
          groupSub += price * quantity;
          count += 1;
        }
      });
      const groupShip = groupSub > 0 && groupSub < freeShipFrom ? shipFee : 0;
      const getShipText = group.querySelector("[data-ship-text]");
      if (groupSub == 0) getShipText.textContent = "Chưa chọn sản phẩm";
      else if (groupSub >= freeShipFrom) getShipText.textContent = "Miễn phí vận chuyển";
      else getShipText.textContent = `Phí vận chuyển ${formatPrice(shipFee)}, mua thêm ${formatPrice(freeShipFrom - groupSub)} để miễn phí`;
      sub += groupSub;
      ship += groupShip;
    });

    const discount = Math.min(voucherDiscount, sub);
    const shipDiscount = Math.min(voucherShipDiscount, ship);
    getSum("count").textContent = count;
    getSum("sub").textContent = formatPrice(sub);
    getSum("ship").textContent = formatPrice(ship);
    getSum("discount").textContent = "-" + formatPrice(discount);
    getSum("shipdiscount").textContent = "-" + formatPrice(shipDiscount);
    cartRoot.querySelector("[data-sum-row='discount']").hidden = discount == 0;
    cartRoot.querySelector("[data-sum-row='shipdiscount']").hidden = shipDiscount == 0;
    getSum("total").textContent = formatPrice(Math.max(0, sub + ship - discount - shipDiscount));
  };

  // Doi chon san pham thi tinh lai (ma giam gia can kiem tra lai nen bo di)
  cartRoot.addEventListener("change", (event) => {
    if (event.target.matches("input[type='checkbox']")) {
      voucherCode = "";
      voucherDiscount = 0;
      voucherShipDiscount = 0;
      cartRoot.querySelector("[data-voucher-msg]").textContent = "";
      recalc();
    }
  });

  // Tang giam so luong
  cartRoot.querySelectorAll(".cart-row").forEach((row) => {
    const input = row.querySelector(".stepper input");

    row.querySelector("[data-remove]").addEventListener("click", () => {
      callApi(`/cart/item/${row.getAttribute("data-id")}`, "DELETE");
    });

    if (!input) return;

    const saveQuantity = () => {
      const max = Number(input.max);
      let value = Number(input.value);
      if (!value || value < 1) value = 1;
      if (value > max) {
        value = max;
        notyf.error(`Chỉ còn ${max} sản phẩm trong kho`);
      }
      input.value = value;
      fetch(`/cart/item/${row.getAttribute("data-id")}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: value }),
      })
        .then(res => res.json())
        .then(data => {
          if (data.code == "error") notyf.error(data.message);
        });
      recalc();
    };

    row.querySelectorAll(".stepper button").forEach((button) => {
      button.addEventListener("click", () => {
        input.value = Number(input.value) + Number(button.getAttribute("data-step"));
        saveQuantity();
      });
    });
    input.addEventListener("change", saveQuantity);
  });

  // Ap dung ma giam gia
  cartRoot.querySelector("[data-voucher-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const code = event.target.voucher.value.trim();
    const getMessage = cartRoot.querySelector("[data-voucher-msg]");
    if (!code) {
      notyf.error("Vui lòng nhập mã giảm giá");
      return;
    }
    fetch("/cart/voucher", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code, items: getSelectedIdList() }),
    })
      .then(res => res.json())
      .then(data => {
        getMessage.textContent = data.message;
        if (data.code == "success") {
          voucherCode = code;
          voucherDiscount = data.discount;
          voucherShipDiscount = data.shipDiscount;
        } else {
          voucherCode = "";
          voucherDiscount = 0;
          voucherShipDiscount = 0;
        }
        recalc();
      });
  });

  cartRoot.querySelector("[data-go-checkout]").addEventListener("click", () => {
    const idList = getSelectedIdList();
    if (idList.length == 0) {
      notyf.error("Vui lòng chọn ít nhất một sản phẩm");
      return;
    }
    let url = `/checkout?items=${idList.join(",")}`;
    if (voucherCode) url += `&voucher=${encodeURIComponent(voucherCode)}`;
    window.location.href = url;
  });

  recalc();
}

// ===== dat hang =====
const checkoutForm = document.querySelector("#checkout-form");
if (checkoutForm) {
  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const submitButton = document.querySelector("button[form='checkout-form']");
    const data = {
      items: checkoutForm.elements.items.value.split(","),
      voucher: checkoutForm.elements.voucher.value,
      name: checkoutForm.elements.name.value,
      phone: checkoutForm.elements.phone.value,
      city: checkoutForm.elements.city.value,
      ward: checkoutForm.elements.ward.value,
      address: checkoutForm.elements.address.value,
      note: checkoutForm.elements.note.value,
      payment: checkoutForm.elements.payment.value,
    };

    submitButton.disabled = true;
    fetch("/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then(res => res.json())
      .then(result => {
        if (result.code == "error") {
          notyf.error(result.message);
          submitButton.disabled = false;
        }
        if (result.code == "success") {
          // Chon ZaloPay thi chuyen sang trang thanh toan cua ZaloPay
          if (result.orderUrl) {
            window.location.href = result.orderUrl;
            return;
          }
          const getModal = document.querySelector("[data-modal='order-done']");
          getModal.querySelector("[data-order-code]").textContent = result.orderCode;
          getModal.removeAttribute("hidden");
        }
      });
  });
}

// ===== tai khoan =====
const profileForm = document.querySelector("#profileForm");
if (profileForm) {
  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    callApi("/account/profile", "PATCH", {
      fullName: profileForm.elements.fullName.value,
      phone: profileForm.elements.phone.value,
      gender: profileForm.elements.gender.value,
    });
  });
}

const passwordForm = document.querySelector("#passwordForm");
if (passwordForm) {
  passwordForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (passwordForm.elements.password.value != passwordForm.elements.confirmPassword.value) {
      notyf.error("Mật khẩu nhập lại không khớp");
      return;
    }
    callApi("/account/change-password", "POST", {
      oldPassword: passwordForm.elements.oldPassword.value,
      password: passwordForm.elements.password.value,
    });
  });
}

const getAvatarInput = document.querySelector("[data-avatar-input]");
if (getAvatarInput) {
  getAvatarInput.addEventListener("change", () => {
    const formData = new FormData();
    formData.append("avatar", getAvatarInput.files[0]);
    callApi("/account/avatar", "POST", formData);
  });
}

// Thanh toan lai don bang ZaloPay
const getPayZaloButtonList = document.querySelectorAll("[data-pay-zalopay]");
getPayZaloButtonList.forEach((button) => {
  button.addEventListener("click", () => {
    callApi("/checkout/zalopay", "POST", { orderId: button.getAttribute("data-pay-zalopay") }, (data) => {
      window.location.href = data.orderUrl;
    });
  });
});

// Thanh toan lai don bang VNPay
document.querySelectorAll("[data-pay-vnpay]").forEach((button) => {
  button.addEventListener("click", () => {
    callApi("/checkout/vnpay", "POST", { orderId: button.getAttribute("data-pay-vnpay") }, (data) => {
      window.location.href = data.orderUrl;
    });
  });
});

// Mo dung tab theo #hash khi vao trang tai khoan (vd #orders)
if (window.location.hash && document.querySelector(".section-19")) {
  const getHashItem = document.querySelector(`.section-19 [data-hash-nav] [data-p="${window.location.hash.slice(1)}"]`);
  if (getHashItem) getHashItem.click();
}
