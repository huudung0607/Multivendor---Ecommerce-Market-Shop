const buttonList =  document.querySelectorAll(".section-21 .inner-menu-dashboard .inner-item");
const panelList = document.querySelectorAll(".section-21 .inner-wrap .panel");
if(buttonList.length > 0){
  buttonList.forEach((item) => {
    item.addEventListener("click", () => {
      panelList.forEach((panel) => {
        if(item.getAttribute("data-p") == panel.getAttribute("data-panel-id")){
          panel.removeAttribute("hidden");
        }
        else panel.setAttribute("hidden", "");
      })
    })
  });
}

const postProduct = document.querySelector(".section-21 .panel .sd-title .btn-primary");
const modal = document.querySelector(".modal");
const cancelModal = document.querySelector(".modal .modal-act button")
if(postProduct){
  postProduct.addEventListener("click", function(){
    modal.removeAttribute("hidden");
    cancelModal.addEventListener("click", () => {
      modal.setAttribute("hidden", "");
    })
  })
}