<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRouter } from 'vue-router';

import 'swiper/swiper-bundle.css';
import { Swiper, SwiperSlide } from 'swiper/vue';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';


gsap.registerPlugin(ScrollTrigger);

const usluge = ref([]);
const error = ref("");
const router=useRouter();

let user=JSON.parse(localStorage.getItem('currentUser'));

onMounted(() => {
  axios.get("http://localhost:3000/services/popular")
    .then((res) => {
      if (res.data.result === "err") {
        error.value = "Greška sa podacima";
        return;
      }
      usluge.value.splice(0, usluge.length);
      usluge.value.push(... res.data.data);
      console.log("Popular services", res.data.data);
    }).catch((err) => {
      console.error(err);
      error.value = "Greška pri preuzimanju podataka";
    });


    gsap.from("#scroll-text", {
    y: 100,
    opacity: 0,
    duration: 1,
    scrollTrigger: {
      trigger: "#scroll-text",
      start: "top 80%",
      end: "bottom 20%",
      toggleActions: "play none none none",
      once: true,
    },
  });
});

function idiNaMasaze(){
  if(user && user.usr_level!==undefined !==null && user.usr_level!==null){
    router.push("/service/masaze")
  }
  else{
    router.push("/services/masaze")
  }
}

const absolutnaPutanjaSlike = (relativnaPutanja) => {
  return `http://localhost:3000/${relativnaPutanja}`;
};
</script>

<template>
  <div class="main-container">
    <div class="hero">
      <div class="hero-text">
        <h1>Dobrodošli na naš sajt!</h1>
        <p>Najbolje masaže za vaše zdravlje</p>
        <button @click="idiNaMasaze">Usluge</button>
      </div>
    </div>

    <div class="content-text" id="scroll-text">
      <h2>Lorem, ipsum dolor sit amet consectetur adipisicing elit. Architecto, aut. Blanditiis dicta at ullam, magnam voluptates, maiores architecto nobis commodi quisquam cumque unde, distinctio beatae tenetur quibusdam! Reiciendis, laboriosam fugit.</h2>
    </div>

    <div> 
      <div class="slider-caption">Istražite naše najtraženije usluge</div>
      <Swiper id="scroll-slider"
        :modules="[Navigation, Pagination]"
        :slides-per-view="1"
        :loop="usluge.length>1"
        navigation
        :pagination="{ clickable: true }"
      >
        <SwiperSlide v-for="(usluga, index) in usluge" :key="index">
          <div class="carousel-item">
            <img :src="absolutnaPutanjaSlike(usluga.usl_slika)" alt="Slika usluge" />
            <!--<div v-if="index<5" class="overlay-text">Ovo je nas favorit</div>-->
            <h3 class="naziv-margin">{{ usluga.usl_naziv }}</h3>
          </div>
        </SwiperSlide>
      </Swiper>
    </div>
    
  </div>
</template>

<style scoped>
.slider-caption{
  text-align: center;
  font-size: 1.1rem;
}
.naziv-margin{
  text-align: center;
  font-size: 1.5rem;
  margin-top: 3px;
}

.main-container > div{
  margin-bottom: 40px;
}
.content-text {
  text-align: center;
  width: 78%;
  margin: 50px auto;
}


#scroll-text, #scroll-carousel {
  opacity: 1;
}
.hero {
  background-image: linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(http://localhost:3000/uploads/hero.webp);
  height: 80vh;
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
}
.hero-text {
  color: white;
  text-align: center;
  font-size: 1.7rem;
}
.hero-text button{
  border: none;
  outline: 0;
  display: inline-block;
  padding: 10px 25px;
  color: black;
  background-color: #ddd;
  text-align: center;
  cursor: pointer;
}
.hero-text button:hover {
  background-color: #555;
  color: white;
}


.carousel-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: 60%;
  margin: 0 auto;
  margin-bottom: 20px;
}

#scroll-slider {
  opacity: 1 !important;
  visibility: visible !important;
  display: block !important;
}

.carousel-item img {
  width: 100% !important;
  height: auto !important;
  object-fit: cover;
  border-radius: 8px;
}

.overlay-text {
  position: absolute;
  left: 15%;
  bottom: 35px;
  color: white;
  font-size: 1.25rem;
  font-weight: bold;
  background: rgba(0, 0, 0, 0.07);
  padding: 2px;
  border-radius: 5px;
}
.swiper-pagination {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  margin: 0;
  z-index: 10;
}

.error-message {
  color: red;
  text-align: center;
  margin-top: 20px;
}
@media (max-width:500px){
  .overlay-text{
    font-size: 1rem;
  }
}
@media (max-width:300px){
  .overlay-text{
    font-size: 0.8rem;
  }
}
@media (max-width:600px){
  .hero-text{
    font-size: 1.5rem;
  }
}
</style>