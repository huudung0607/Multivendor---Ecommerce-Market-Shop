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

if (buttonOpenModalList.length > 0) {
  buttonOpenModalList.forEach((button) => {
    button.addEventListener("click", () => {
      const modalId = button.getAttribute("data-open-modal");
      const getModal = document.querySelector(`[data-modal="${modalId}"]`);

      if (getModal) {
        // Đổ dữ liệu từ nút (data-fill-xxx) vào modal ([data-fill="xxx"])
        const attributeList = Array.from(button.attributes);
        attributeList.forEach((attribute) => {
          if (attribute.name.startsWith("data-fill-")) {
            const key = attribute.name.replace("data-fill-", "");
            const getTarget = getModal.querySelector(`[data-fill="${key}"]`);
            if (getTarget) {
              if (getTarget.tagName == "INPUT" || getTarget.tagName == "TEXTAREA") {
                getTarget.value = attribute.value;
              } else {
                getTarget.textContent = attribute.value;
              }
            }
          }
        });

        if (button.hasAttribute("data-confirm-delete")) {
          rowDelete = button.closest("tr, .cat-card, .banner-card");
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

// Xác nhận xóa (tạm thời chỉ xóa dòng trên giao diện)
const buttonDoDelete = document.querySelector("[data-do-delete]");
if (buttonDoDelete) {
  buttonDoDelete.addEventListener("click", () => {
    // TODO: gọi API xóa thật
    if (rowDelete) {
      rowDelete.remove();
      rowDelete = null;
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

// TODO: thay dữ liệu mẫu bằng dữ liệu từ backend
if (getRevenueChart && typeof Chart !== "undefined") {
  new Chart(getRevenueChart, {
    data: {
      labels: ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12"],
      datasets: [
        {
          type: "bar",
          label: "Doanh thu (triệu đ)",
          data: [62, 71, 80, 76, 92, 101, 98, 110, 121, 118, 135, 150],
          backgroundColor: colorMain,
          borderRadius: 6,
          yAxisID: "y",
        },
        {
          type: "line",
          label: "Đơn hàng",
          data: [410, 480, 530, 510, 610, 690, 670, 740, 800, 790, 880, 960],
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
      labels: ["Thời trang", "Điện tử", "Nhà cửa", "Làm đẹp", "Khác"],
      datasets: [
        {
          data: [32, 24, 18, 14, 12],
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
        value: /[A-Z]/g,
        errorMessage: 'Tối thiểu một chữ cái hoa',
      },
      {
        rule: 'customRegexp',
        value: /[a-z]/g,
        errorMessage: 'Tối thiểu một chữ cái thường',
      },
      {
        rule: 'customRegexp',
        value: /\d/,
        errorMessage: 'Tối thiểu một chữ số',
      },
      {
        rule: 'customRegexp',
        value: /[a-zA-Z0-9\s]/,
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
      const fullName = event.target.fullName.value;
      const email = event.target.email.value;
      const password = event.target.password.value;
      const dataFinal = {
        fullName: fullName,
        email: email,
        password: password,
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