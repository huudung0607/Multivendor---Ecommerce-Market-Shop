// ===== sidebar =====
const getSide = document.querySelector(".admin-side");
const getOverlay = document.querySelector(".admin-overlay");
const buttonBurger = document.querySelector("[data-burger]");

if (buttonBurger) {
  buttonBurger.addEventListener("click", () => {
    getSide.classList.toggle("open");
    getOverlay.classList.toggle("show");
  });
}

if (getOverlay) {
  getOverlay.addEventListener("click", () => {
    getSide.classList.remove("open");
    getOverlay.classList.remove("show");
  });
}

// Đánh dấu mục menu đang mở
const getMenuList = document.querySelectorAll(".admin-side .inner-item");
if (getMenuList.length > 0) {
  getMenuList.forEach((item) => {
    if (item.getAttribute("href") == window.location.pathname) {
      item.classList.add("active");
    }
  });
}
// End sidebar

// ===== modal =====
const buttonOpenModalList = document.querySelectorAll("[data-open-modal]");
const buttonCloseModalList = document.querySelectorAll("[data-close]");
const getModalList = document.querySelectorAll(".modal");
let rowDelete = null;
let deleteUrl = null;

if (buttonOpenModalList.length > 0) {
  buttonOpenModalList.forEach((button) => {
    button.addEventListener("click", () => {
      const modalId = button.getAttribute("data-open-modal");
      const getModal = document.querySelector(`[data-modal="${modalId}"]`);

      if (getModal) {
        // Xoa du lieu cu cua lan mo truoc (vd form them moi sau khi sua)
        const getModalForm = getModal.querySelector("form");
        if (getModalForm) {
          getModalForm.reset();
        }

        // Đổ dữ liệu từ nút (data-fill-xxx) vào modal ([data-fill="xxx"])
        const attributeList = Array.from(button.attributes);
        attributeList.forEach((attribute) => {
          if (attribute.name.startsWith("data-fill-")) {
            const key = attribute.name.replace("data-fill-", "");
            const getLink = getModal.querySelector(`[data-fill-href="${key}"]`);
            if (getLink) {
              getLink.setAttribute("href", attribute.value || "#");
            }
            const getTarget = getModal.querySelector(`[data-fill="${key}"]`);
            if (getTarget) {
              if (getTarget.tagName == "INPUT" || getTarget.tagName == "TEXTAREA" || getTarget.tagName == "SELECT") {
                getTarget.value = attribute.value;
              } else {
                getTarget.textContent = attribute.value;
              }
            }
          }
        });

        if (button.hasAttribute("data-confirm-delete")) {
          rowDelete = button.closest("tr, .cat-card, .banner-card");
          deleteUrl = button.getAttribute("data-url");
        }

        getModal.removeAttribute("hidden");
      }
    });
  });
}

if (buttonCloseModalList.length > 0) {
  buttonCloseModalList.forEach((button) => {
    button.addEventListener("click", () => {
      button.closest(".modal").setAttribute("hidden", "");
    });
  });
}

if (getModalList.length > 0) {
  getModalList.forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target == modal) {
        modal.setAttribute("hidden", "");
      }
    });
  });
}

// Xác nhận xóa: goi API xoa roi tai lai trang
const buttonDoDelete = document.querySelector("[data-do-delete]");
if (buttonDoDelete) {
  buttonDoDelete.addEventListener("click", () => {
    if (deleteUrl) {
      callApi(deleteUrl, "DELETE");
    }
    buttonDoDelete.closest(".modal").setAttribute("hidden", "");
  });
}
// End modal

// ===== chọn nhiều =====
const buttonCheckAll = document.querySelector("[data-check-all]");
const buttonCheckRowList = document.querySelectorAll("[data-check-row]");
const getBulkBar = document.querySelector("[data-bulk]");

const updateBulkBar = () => {
  if (getBulkBar) {
    let count = 0;
    buttonCheckRowList.forEach((item) => {
      if (item.checked) {
        count++;
      }
    });
    getBulkBar.querySelector("[data-bulk-count]").textContent = count;
    if (count > 0) {
      getBulkBar.classList.add("show");
    } else {
      getBulkBar.classList.remove("show");
    }
  }
};

if (buttonCheckAll) {
  buttonCheckAll.addEventListener("change", () => {
    buttonCheckRowList.forEach((item) => {
      item.checked = buttonCheckAll.checked;
    });
    updateBulkBar();
  });
}

if (buttonCheckRowList.length > 0) {
  buttonCheckRowList.forEach((item) => {
    item.addEventListener("change", () => {
      updateBulkBar();
    });
  });
}
// End chọn nhiều


// ===== hiện / ẩn mật khẩu =====
const buttonTogglePassword = document.querySelector("[data-toggle-pw]");
if (buttonTogglePassword) {
  buttonTogglePassword.addEventListener("click", () => {
    const getInput = buttonTogglePassword.parentElement.querySelector("input");
    const getIcon = buttonTogglePassword.querySelector("i");
    if (getInput.type == "password") {
      getInput.type = "text";
      getIcon.className = "fa-solid fa-eye-slash";
    } else {
      getInput.type = "password";
      getIcon.className = "fa-solid fa-eye";
    }
  });
}
// End hiện / ẩn mật khẩu

// ===== biểu đồ dashboard =====
const getRevenueChart = document.getElementById("revenueChart");
const getCategoryChart = document.getElementById("categoryChart");
const colorMain = "rgb(31, 138, 91)";
const colorBlue = "#2f7bd8";

// Du lieu that tu server (window.dashboardData)
const dashboardData = window.dashboardData || { labels: [], revenue: [], orders: [], categoryLabels: [], categoryValues: [] };
if (getRevenueChart && typeof Chart !== "undefined") {
  new Chart(getRevenueChart, {
    data: {
      labels: dashboardData.labels,
      datasets: [
        {
          type: "bar",
          label: "Doanh thu (đ)",
          data: dashboardData.revenue,
          backgroundColor: colorMain,
          borderRadius: 6,
          yAxisID: "y",
        },
        {
          type: "line",
          label: "Đơn hàng",
          data: dashboardData.orders,
          borderColor: colorBlue,
          backgroundColor: colorBlue,
          tension: 0.35,
          yAxisID: "y1",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      scales: {
        y: { beginAtZero: true },
        y1: {
          position: "right",
          beginAtZero: true,
          grid: { drawOnChartArea: false },
        },
        x: { grid: { display: false } },
      },
      plugins: { legend: { position: "bottom" } },
    },
  });
}

if (getCategoryChart && typeof Chart !== "undefined") {
  new Chart(getCategoryChart, {
    type: "doughnut",
    data: {
      labels: dashboardData.categoryLabels,
      datasets: [
        {
          data: dashboardData.categoryValues,
          backgroundColor: [colorMain, colorBlue, "#e08a1e", "#7a52c7", "#b7c2bd"],
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "65%",
      plugins: { legend: { position: "bottom" } },
    },
  });
}
// End biểu đồ dashboard

//login
const loginForm = document.querySelector("#loginForm");
if(loginForm){
  const validator = new JustValidate("#loginForm");
  validator
    .addField('#email',[
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập Email của bạn',
      },
      {
        rule: 'email',
        errorMessage: 'Định dạng Email không hợp lệ',
      }
    ])
    .addField('#password',[
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập mật khẩu của bạn',
      }
    ])
    .onSuccess(function(event) {
      const email = event.target.email.value;
      const password = event.target.password.value;
      const dataFinal = {
        email: email,
        password: password,
      }
      fetch(`/${pathAdmin}/login`, { 
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(dataFinal)
      })
        .then(res => res.json())
        .then(data => {
          if(data.code == "error"){
            notyf.error(data.message);
          }
          if(data.code == "success"){
            drawNotyf(data);
            window.location.href = `/${pathAdmin}/dashboard`;
          }
        });
    });
}
//end login

// sign up
const signupForm = document.querySelector("#signupForm");
if(signupForm){
  const validator = new JustValidate("#signupForm");
  validator
    .addField('#fullName', [
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập tên của bạn',
      }
    ])
    .addField('#email',[
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập Email của bạn',
      },
      {
        rule: 'email',
        errorMessage: 'Định dạng Email không hợp lệ',
      }
    ])
    .addField('#password',[
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập mật khẩu của bạn',
      },
      {
        rule: 'minLength',
        value: 8,
        errorMessage: 'Mật khẩu phải tối thiểu 8 ký tự',
      },
      {
        rule: 'customRegexp',
        value: /[A-Z]/,
        errorMessage: 'Tối thiểu một chữ cái hoa',
      },
      {
        rule: 'customRegexp',
        value: /[a-z]/,
        errorMessage: 'Tối thiểu một chữ cái thường',
      },
      {
        rule: 'customRegexp',
        value: /\d/,
        errorMessage: 'Tối thiểu một chữ số',
      },
      {
        rule: 'customRegexp',
        value: /[^a-zA-Z0-9\s]/,
        errorMessage: 'Tối thiểu một kí tự đặc biệt',
      },
    ])
    .addField('#rpassword', [
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập xác nhận mật khẩu mới!'
      },
      {
        validator: (value, context) => value == context["#password"].elem.value,
        errorMessage: 'Mật khẩu xác nhận không khớp!'
      },
    ])
    .addField('#otp', [
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập mã OTP',
      },
      {
        rule: 'customRegexp',
        value: /^\d{6}$/,
        errorMessage: 'Mã OTP gồm 6 chữ số',
      },
    ])
    .onSuccess(function(event) {
      const fullName = event.target.fullName.value;
      const email = event.target.email.value;
      const password = event.target.password.value;
      const dataFinal = {
        fullName: fullName,
        email: email,
        password: password,
        otp: event.target.otp.value,
      }
      fetch(`/${pathAdmin}/login/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(dataFinal)
      })
        .then(res => res.json())
        .then(data => {
          if(data.code == "error"){
            notyf.error(data.message);
          }
          if(data.code == "success"){
            drawNotyf(data);
            window.location.href = `/${pathAdmin}/login`;
          }
        });
    });
}
// end sign up

// Gui ma OTP (dung chung cho dang ky va quen mat khau)
const buttonSendOtp = document.querySelector("#sendOtp");
if(buttonSendOtp){
  buttonSendOtp.addEventListener("click", () => {
    const email = document.querySelector("#email").value;
    if(!email){
      notyf.error("Vui lòng nhập Email trước");
      return;
    }
    // Trang dang ky va quen mat khau dung 2 duong dan khac nhau
    const url = document.querySelector("#signupForm")
      ? `/${pathAdmin}/login/signup/send-otp`
      : `/${pathAdmin}/login/forgot-password/send-otp`;

    buttonSendOtp.disabled = true;
    fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email: email })
    })
      .then(res => res.json())
      .then(data => {
        if(data.code == "error"){
          notyf.error(data.message);
          buttonSendOtp.disabled = false;
        }
        if(data.code == "success"){
          notyf.success(data.message);
          // Dem nguoc 60 giay moi cho gui lai
          let second = 60;
          buttonSendOtp.textContent = `Gửi lại (${second}s)`;
          const timer = setInterval(() => {
            second--;
            if(second <= 0){
              clearInterval(timer);
              buttonSendOtp.textContent = "Gửi lại";
              buttonSendOtp.disabled = false;
            } else buttonSendOtp.textContent = `Gửi lại (${second}s)`;
          }, 1000);
        }
      });
  });
}

// Quen mat khau
const forgotForm = document.querySelector("#forgotForm");
if(forgotForm){
  const validator = new JustValidate("#forgotForm");
  validator
    .addField('#email', [
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập Email của bạn',
      },
      {
        rule: 'email',
        errorMessage: 'Định dạng Email không hợp lệ',
      }
    ])
    .addField('#otp', [
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập mã OTP',
      },
      {
        rule: 'customRegexp',
        value: /^\d{6}$/,
        errorMessage: 'Mã OTP gồm 6 chữ số',
      },
    ])
    .addField('#password', [
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập mật khẩu mới',
      },
      {
        rule: 'minLength',
        value: 8,
        errorMessage: 'Mật khẩu phải tối thiểu 8 ký tự',
      },
      {
        rule: 'customRegexp',
        value: /[A-Z]/,
        errorMessage: 'Tối thiểu một chữ cái hoa',
      },
      {
        rule: 'customRegexp',
        value: /[a-z]/,
        errorMessage: 'Tối thiểu một chữ cái thường',
      },
      {
        rule: 'customRegexp',
        value: /\d/,
        errorMessage: 'Tối thiểu một chữ số',
      },
      {
        rule: 'customRegexp',
        value: /[^a-zA-Z0-9\s]/,
        errorMessage: 'Tối thiểu một kí tự đặc biệt',
      },
    ])
    .addField('#rpassword', [
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập xác nhận mật khẩu mới!'
      },
      {
        validator: (value, context) => value == context["#password"].elem.value,
        errorMessage: 'Mật khẩu xác nhận không khớp!'
      },
    ])
    .onSuccess(function(event) {
      const dataFinal = {
        email: event.target.email.value,
        otp: event.target.otp.value,
        password: event.target.password.value,
      }
      fetch(`/${pathAdmin}/login/forgot-password/reset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(dataFinal)
      })
        .then(res => res.json())
        .then(data => {
          if(data.code == "error"){
            notyf.error(data.message);
          }
          if(data.code == "success"){
            drawNotyf(data);
            window.location.href = `/${pathAdmin}/login`;
          }
        });
    });
}
// End quen mat khau


// ===== goi API dung chung =====
// Goi API roi hien thong bao, thanh cong thi tai lai trang
const callApi = (url, method, body) => {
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
        drawNotyf(data);
        window.location.reload();
      }
    });
}

// Form co data-api: gui bang FormData (co the kem anh)
const getApiFormList = document.querySelectorAll("form[data-api]");
getApiFormList.forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    // Action co :id thi thay bang gia tri o input name="id" (do modal dien vao)
    let url = form.getAttribute("action");
    if (form.elements.id) {
      url = url.replace(":id", form.elements.id.value);
    }
    callApi(url, form.getAttribute("data-method") || "POST", new FormData(form));
  });
});

// Nut co data-api-url: bam la goi API (vd khoa tai khoan, duyet)
const getApiButtonList = document.querySelectorAll("[data-api-url]");
getApiButtonList.forEach((button) => {
  button.addEventListener("click", () => {
    const message = button.getAttribute("data-confirm");
    if (message && !confirm(message)) return;
    callApi(button.getAttribute("data-api-url"), button.getAttribute("data-method") || "PATCH");
  });
});


// Cong tat (switch): doi la goi API
const getToggleList = document.querySelectorAll("[data-toggle-url]");
getToggleList.forEach((input) => {
  input.addEventListener("change", () => {
    callApi(input.getAttribute("data-toggle-url"), "PATCH");
  });
});
