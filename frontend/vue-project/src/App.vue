<script setup>
import { RouterLink, RouterView } from 'vue-router'
import {ref, reactive, onMounted, onBeforeUnmount, nextTick, watch} from 'vue'
import { useRouter,useRoute } from 'vue-router';
import NavOtvori from './components/icons/NavOtvori.vue';
import NavZatvori from './components/icons/NavZatvori.vue';
import RightArrow from './components/icons/RightArrow.vue';


let router=useRouter();
const route = useRoute();

onMounted(()=>{
  let user=localStorage.getItem('currentUser');
  if(user){
    Object.assign(currentUser, JSON.parse(user));
  }
})

function clearLocalStorage() {
    localStorage.clear();
}

const showNav=ref(false);
const showDropDown=ref(false);
const navRef=ref(null);
const dropDownRef=ref(null);

let currentUser=reactive({});

function handleLogin(userData){
  console.log("handling login for",userData);
  Object.assign(currentUser,userData);
  localStorage.setItem('currentUser', JSON.stringify(userData));
}
function handleLogOut(){
  delete currentUser.usr_id;
  currentUser.usr_id=undefined;
  currentUser.usr_level=undefined;
  sessionStorage.clear(); 
  localStorage.removeItem("currentUser");
  nextTick(()=>{
    router.push('/');
  })
  console.log(currentUser);
}
function toggleDropDown() {
  showDropDown.value = !showDropDown.value;
}
function toggleNav(){
  showNav.value=!showNav.value;
}

function handleClickOutside(event) {
  if (showNav.value && !navRef.value.contains(event.target)) {
    showNav.value = false;
  }
  if (showDropDown.value && !dropDownRef.value.contains(event.target)) {
    showDropDown.value = false;
  }
}

watch(() => route.path, () => {
  showNav.value = false;
});
</script>

<template>
  <div class="app-container">
    <header>
      <div class="wrapper">
        <div class="gore-desno">
          <div>
            <button @click="toggleNav" class="nav-toggle">
              <NavOtvori v-if="!showNav" />
              <NavZatvori v-else />
            </button>
            </div>
          <div class="container-gore-desno">
            <RouterLink v-if="currentUser.usr_id === undefined" to="/registracija">Registracija</RouterLink>
            <RouterLink v-if="currentUser.usr_id === undefined" to="/login">Prijavi se</RouterLink>
            <button class="bttn-logout" @click="handleLogOut()" v-if="currentUser.usr_id !== undefined">Odjavi se</button>
          </div>
        </div>

        <nav :class="{'nav-open': showNav}" ref="navRef">
          <RouterLink to="/">Pocetna</RouterLink>
          <div @click="handleClickOutside"></div>

          <div class="dropdown" @mouseover="showDropDown = true" @mouseleave="showDropDown = false" @click="toggleDropDown" ref="dropDownRef">
            <div v-if="currentUser.usr_id === undefined || currentUser.usr_level === 2">Usluge <RightArrow class="right-arrow" /></div>
            <div v-if="currentUser.usr_level === 1 && currentUser.usr_id !== undefined">Upravljaj <RightArrow class="right-arrow" /></div>
            <div class="dropdown-content" v-if="showDropDown">
              <router-link v-if="currentUser.usr_id === undefined" to="/services/masaze">Masaze</router-link>
              <router-link v-if="currentUser.usr_level === 2" to="/service/masaze">Masaze</router-link>
              <router-link v-if="currentUser.usr_level === 1" to="/admin/masaze">Masaze</router-link>
              <RouterLink v-if="currentUser.usr_level === 1" to="/admin/rezervacije">Rezervacije</RouterLink>
              <router-link v-if="currentUser.usr_level === 1" to="/admin/users">Korisnici</router-link>
            </div>
          </div>

          <RouterLink v-if="currentUser.usr_level === 2" :to="{name:'masaze'}">Vase rezervacije</RouterLink>
          <RouterLink v-if="currentUser.usr_level === 2" to="/zakazivanja">Zakazivanja</RouterLink>
          
          <RouterLink v-if="currentUser.usr_id === undefined" to="/registracija">Registracija</RouterLink>
          <RouterLink v-if="currentUser.usr_id === undefined" to="/login">Prijavi se</RouterLink>
          <button class="bttn-logout" @click="handleLogOut()" v-if="currentUser.usr_id !== undefined">Odjavi se</button>
          
        </nav>
        <div v-if="showNav" class="overlay"></div>
      </div>
    </header>

    <main :class="{'full-width': $route.path === '/', 'limited-width': $route.path !== '/'}" class="main-content">
      <RouterView @loggedin="handleLogin" />
    </main>

    <footer class="site-footer">
      <div class="footer-wrapper">
        <div class="kontakt">Kontaktirajte nas</div><br>
        <p>Kontakt: +381 1231231</p>
        <p>Email: email@gmail.com</p><br>
        <p>&copy; 2024 Your Company. Sva prava zadrzava.</p><div>Lorem, ipsum dolor sit amet consectetur adipisicing elit. Tempore magni reiciendis neque praesentium harum numquam rerum, minima corporis odit itaque labore illum adipisci repellat pariatur officia assumenda ex, dolorum consequatur!</div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
body {
  font-family: 'Roboto', 'Open Sans', sans-serif;
}
button{
  margin: 0;
  padding: 0;
}
.kontakt{
  font-size: 19px;
  font-weight: 500;
}
.gore-desno{
  display: flex;
  justify-content: space-between;
  text-align: center;
  font-size: 15px;
}
.container-gore-desno{
  display: flex;
  flex-direction: row;
  gap: 3px;
}
.korpa{
  cursor: pointer;
  margin-right: 4px;
}
.korpa svg{
  color: #4285F4;
}
header{
  font-weight: 500;
  font-size: large;
  position: sticky;
  top: 0;
  z-index: 9999;
}
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
.nav-toggle {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.5rem;
  padding: 10px;
}
nav button{
  background-color: white;
  color: black;
}
.dropdown {
  position: relative;
  display: inline-block;
}

.dropdown-content {
  display: none;
  position: absolute;
  background-color: #f9f9f9;
  z-index: 1;
  left: 100%;
}

.dropdown:hover .dropdown-content{
  display: block;
}


header {
  line-height: 1.5;
  max-height: 100vh;
  padding: 22px 0;
  background-color: white;
  border-bottom: 3px solid black;
}


nav {
  width: 100%;
  font-size: 15px;
  position: relative;
}

nav a {
  display: inline-block;
  font-weight: 500;
  margin: 0 0.7rem;
  text-align: center;
}

.bttn-logout{
  border-radius: 4px;
  border: none;
  cursor: pointer;
  align-items: baseline;
}

.main-content {
  flex-grow: 1;
}
.container-gore-desno{
  display: none;
}

.site-footer {
  padding: 20px;
  text-align: center;
  background-color: #f3f3f3;
  border-top: 2px solid gray;
}
.footer-wrapper{
  width: 75%;
  margin: 0 auto;
}

.limited-width {
  width: 73%;
  margin: 0 auto;
}
.router-link-active {
    border-bottom: 1px solid black;
    color: silver;
    font-weight: 400;
}

@media (min-width: 760px) {
  nav {
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .dropdown-content {
    display: none;
    position: absolute;
    background-color: #f9f9f9;
    z-index: 1;
    top: 100%;
    left: 0; 
    border: 1px solid #ddd;
  }
  nav button{
    position: relative;
    top: 2px;
  }
  .bttn-logout{
    margin-left: 4px;
    font-size: 14px;
    font-weight: 500;
    background-color: black;
    color: white;
    padding: 2px;
  }

  .dropdown:hover .dropdown-content, .dropdown-content.show {
    display: block;
  }
  .right-arrow{
    display: none;
  }
}

@media (max-width: 760px) {
  .nav-toggle {
    display: block;
    position: absolute;
    top: 0;
    left: 3%;
    z-index: 100;
  }

  nav {
    position: fixed;
    left: 0;
    top: 0;
    height: 100%;
    width: 45%;
    transform: translateX(-100%);
    transition: transform 0.3s ease-in-out;
    background-color: white;
    display: flex;
    flex-direction: column;
    align-items: baseline;
    z-index: 50;
    border-collapse: collapse;
  }
  .dropdown {
  position: relative;
  display: block;
}
.container-gore-desno{
  display: flex;
  gap: 5px;
}

  nav.nav-open {
    transform: translateX(0);
  }
  nav.nav-open a:nth-child(1) {
    margin-top: 25%;
  }

  nav a, .bttn-logout, .dropdown{
    width: 100%; 
    padding: 10px;
    text-align: center;
    border-top: 2px solid black;
    box-sizing: border-box;
    border-collapse: collapse;
  }
  

  .dropdown-content {
    display: none;
    background-color: #f9f9f9;
    position: absolute;
    z-index: 1;
    left: 100%;
    top:0;
  }
  
  .overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(1px);
    z-index: 40;
    padding: 5px;
  }
  .main-content{
    transition: opacity 0.3s ease;
  } 
  .dropdown div {
    display: block;
  padding: 10px;
  text-align: center;
  box-sizing: border-box;
}
.right-arrow {
  position: absolute;
 top: 45%;
 right: 5px; 
}

nav a{
  margin: 0;
}
nav button{
  background-color: black;
  color: white;
}
  .dropdown:hover .dropdown-content, .dropdown-content.show {
    display: block;
  }
}

@media (max-width:480px){
  
  nav.nav-open a:nth-child(1) {
    margin-top: 40%;
  }
  .limited-width{
    width:100%;
    padding: 0 ;
  }
}

</style>