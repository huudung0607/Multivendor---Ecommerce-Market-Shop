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
      form.submit();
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
      {
        rule: "minLength",
        value: 8,
        errorMessage: "Mật khẩu phải tối thiểu 8 ký tự",
      },
      {
        rule: "customRegexp",
        value: /[A-Z]/g,
        errorMessage: "Tối thiểu một chữ cái hoa",
      },
      {
        rule: "customRegexp",
        value: /[a-z]/g,
        errorMessage: "Tối thiểu một chữ cái thường",
      },
      {
        rule: "customRegexp",
        value: /\d/,
        errorMessage: "Tối thiểu một chữ số",
      },
      {
        rule: "customRegexp",
        value: /[a-zA-Z0-9\s]/,
        errorMessage: "Tối thiểu một kí tự đặc biệt",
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
        errorMessage: "Vui lòng nhập mật khẩu của bạn",
      },
      {
        rule: "minLength",
        value: 8,
        errorMessage: "Mật khẩu phải tối thiểu 8 ký tự",
      },
      {
        rule: "customRegexp",
        value: /[A-Z]/g,
        errorMessage: "Tối thiểu một chữ cái hoa",
      },
      {
        rule: "customRegexp",
        value: /[a-z]/g,
        errorMessage: "Tối thiểu một chữ cái thường",
      },
      {
        rule: "customRegexp",
        value: /\d/,
        errorMessage: "Tối thiểu một chữ số",
      },
      {
        rule: "customRegexp",
        value: /[a-zA-Z0-9\s]/,
        errorMessage: "Tối thiểu một kí tự đặc biệt",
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
console.log(getLogOutButton);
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