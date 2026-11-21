// Create an instance of Notyf
var notyf = new Notyf({
  duration: 3000,
  position: {
    x: "right",
    y: "top",
  },
});

let notify = sessionStorage.getItem("notify");
if(notify){
  notify = JSON.parse(notify);
  if(notify.code == "error"){
    notyf.error(notify.message);
  }
  if(notify.code == "success"){
    notyf.success(notify.message);
  }
  sessionStorage.removeItem("notify");
}

const drawNotyf = (data) =>{
  sessionStorage.setItem("notify", JSON.stringify({
    code: data.code,
    message: data.message,
  }));
};