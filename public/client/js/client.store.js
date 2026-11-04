const buttonFollow = document.querySelector("[data-follow]");
if(buttonFollow){
  buttonFollow.addEventListener("click", () => {
    if(buttonFollow.classList.contains("follow")){
      buttonFollow.classList.remove("follow");
      buttonFollow.innerHTML = "+ Theo dõi";
    }
    else{
      buttonFollow.classList.add("follow");
      buttonFollow.innerHTML = `<i class="fa-solid fa-check"></i>Đã theo dõi`;
    }
  })
}