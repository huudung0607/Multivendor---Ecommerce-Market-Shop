const form = document.querySelector(".section-20 .reg-wrap #reg-form");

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
      { rule: "required", errorMessage: "Vui lòng nhập họ tên chủ gian hàng" },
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
    [{ rule: "required", errorMessage: "Bạn cần đồng ý chính sách người bán" }],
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
      item.textContent = form.elements[item.getAttribute("data-review")].value;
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