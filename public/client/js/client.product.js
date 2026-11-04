const getAdjustButton = document.querySelectorAll(".section-10 .stepper button");
const inputValue = document.querySelector(".section-10 .stepper input[type='number']")
if(getAdjustButton.length > 0){
  getAdjustButton.forEach((button) => {
    button.addEventListener("click", () => {
      let value = Number(inputValue.value);
      let max = Number(inputValue.max);
      let min = Number(inputValue.min);
      if(button.classList.contains("decrease")){
        if(value == min){
          value = min;
        }
        else{
          value -= 1;
        }
      }
      else if(button.classList.contains("increase")){
        if(value == max){
          value = max;
        }
        else{
          value += 1;
        }
      }
      inputValue.value = value;
    })
  })
}