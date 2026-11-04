const loginButton = document.querySelectorAll(".section-16 .auth-tabs button");
const authForm = document.querySelectorAll(".section-16 .auth-box .auth-form")
if(loginButton.length > 0){
  loginButton.forEach((item) => {
    item.addEventListener("click", () => {
      loginButton.forEach((x) => {
        x.classList.remove("is-active");
      })
      item.classList.add("is-active");

      authForm.forEach((x) => {
        if(item.getAttribute("data-tab") != x.getAttribute("data-panel")){
          x.setAttribute("hidden", "");
        }
        else x.removeAttribute("hidden");
      })
    });
  })
}

//show Password Login
const getPasswordToggleList = document.querySelectorAll(".section-16 .auth-form .toggle-pass");
const getLoginInput = document.getElementById("l-pass");
const getRegisterInput = document.getElementById("r-pass");
const passwordLogin = getPasswordToggleList[0];
const passwordRegister = getPasswordToggleList[1];

passwordLogin.addEventListener("click", () => {
  if(getLoginInput.type == "password"){
    getLoginInput.type = "text";
  }
  else getLoginInput.type = "password";
})

passwordRegister.addEventListener("click", () => {
  if(getRegisterInput.type == "password"){
    getRegisterInput.type = "text";
  }
  else getRegisterInput.type = "password";
})
//end show Password