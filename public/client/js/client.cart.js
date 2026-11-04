// Button checked
const buttonCheckedAll = document.querySelector(".section-14 .cart-head .check input[type='checkbox']");
const buttonCheckGroupList = document.querySelectorAll(".section-14 .cart-group .check input[type='checkbox']");
const buttonCheckRowList = document.querySelectorAll(".section-14 .cart-row input[type='checkbox']");

if(buttonCheckGroupList.length > 0){
  buttonCheckGroupList.forEach((item) => {
    item.addEventListener("change", (input) =>{
      const getRow = item.closest(".cart-group")
      const getRowList = getRow.querySelectorAll(".cart-row input[type='checkbox']");
      getRowList.forEach((x) => {
        x.checked = item.checked;
      })
    })
  })
}

if(buttonCheckedAll){
  buttonCheckedAll.addEventListener("change", () => {
    buttonCheckGroupList.forEach((item) => {
      item.checked = buttonCheckedAll.checked;
    })
    buttonCheckRowList.forEach((item) => {
      item.checked = buttonCheckedAll.checked;
    })
  })
}
// End Button checked

//Voucher Hint
const buttonVoucherHint = document.querySelectorAll(".section-14 .voucher-hint button");const getInputVoucher = document.querySelector(".section-14 .voucher-row input");
if(buttonVoucherHint.length > 0){
  buttonVoucherHint.forEach((item) => {
    item.addEventListener("click", () => {
      getInputVoucher.value = item.innerHTML;
    })
  })
}
//End Voucher Hint