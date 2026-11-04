const getHashNavAccount = document.querySelector("[data-hash-nav]");
const getMenuAccount = getHashNavAccount.querySelectorAll(".inner-item");
const panelList = document.querySelectorAll(".section-19 .panel")
if(getMenuAccount.length > 0){  
  getMenuAccount.forEach((item) => {
    item.addEventListener("click", () =>{
      const dataP = item.getAttribute("data-p");
      panelList.forEach((panel) => {
        if(dataP == panel.getAttribute("data-panel-id")){
          panel.removeAttribute("hidden");
        }
        else panel.setAttribute("hidden", "");
      })
    });
  });
}