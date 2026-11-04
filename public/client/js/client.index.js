// Banner chính ở trang chủ (Section 1)
if (typeof Swiper !== "undefined" && document.querySelector(".swiperSection1")) {
  var swiperSection1 = new Swiper(".swiperSection1", {
    slidesPerView: 1,
    rewind: true,
    speed: 600,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false,
      pauseOnMouseEnter: true,
    },
    pagination: {
      el: ".hero-dots",
      clickable: true,
      bulletClass: "hero-bullet",
      bulletActiveClass: "is-active",
      renderBullet: function (index, className) {
        return (
          '<button type="button" class="' +
          className +
          '" aria-label="Banner ' +
          (index + 1) +
          '"></button>'
        );
      },
    },
    navigation: {
      nextEl: ".hero-next",
      prevEl: ".hero-prev",
    },
  });
}
