<script setup>
  import { ref, onMounted } from "vue";
  import axios from "axios";
  import { useRouter } from "vue-router";

  let regEmail=ref("");
  let regPass=ref("");
  let error=ref("");
  let regPotvrdiSifru=ref("");
  let poruka = ref("");
  let prikazPoruke = ref(false);
  let regName=ref("");

  const router=useRouter();

  function idiNaLogin(){
    prikazPoruke.value=true;
    poruka.value="Dodajemo vase podatke";
    setTimeout(()=>{
            poruka.value="";
            prikazPoruke.value=false;
            router.push('/login');
        },3000);
    
  }
  function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
    }

  function doRegistrovanje(){
    if(regEmail.value.length<1){
        error.value="Unesite email";
        return;
    }
    if(!isValidEmail(regEmail.value)) {
        error.value = "Neispravan format e-mail adrese";
        return;
    }
    if(regPass.value!==regPotvrdiSifru.value){
        error.value="Lozinke se ne poklapaju";
        return;
    }
    if(regPass.value.length < 1 || regPotvrdiSifru.value.length < 1) {
        error.value = "Unesite lozinku";
        return;
    }
    if(regName.value.length<1){
        error.value="Unesite vase ime";
        return;
    }

    axios.post("http://localhost:3000/registracija",{
      regEmail:regEmail.value,
      regPass:regPass.value,
      regName:regName.value
    }).then((res)=>{
      if(res.data.result==="err"){
          error.value=res.data.message;
          return;
      }
        idiNaLogin();
    })
  }
</script>

<template>
  <div>
    <div class="loginContainer">
        <h3 class="login-title">Registracija</h3>
        <div class="user-input-wrp">
            <br/>
            <input @keydown.enter="doRegistrovanje" v-model="regEmail" type="text" class="inputText" required/>
            <span class="floating-label">Email adresa</span>
        </div>
        <div class="user-input-wrp">
            <br/>
            <input @keydown.enter="doRegistrovanje" v-model="regName" type="text" class="inputText" required/>
            <span class="floating-label">Ime</span>
        </div>
        <div class="user-input-wrp">
            <br/>
            <input @keydown.enter="doRegistrovanje" v-model="regPass" type="password" class="inputText" required/>
            <span class="floating-label">Sifra</span>
        </div>
        <div class="user-input-wrp">
            <br/>
            <input @keydown.enter="doRegistrovanje" v-model="regPotvrdiSifru" type="password" class="inputText" required/>
            <span class="floating-label">Unesite ponovo sifru</span>
        </div>
        <div v-if="error.length>0">
            {{ error }}
        </div>

        <div class="bttn-container">
            <button class="reg-button" @click="doRegistrovanje">Registruj me</button>
        </div>
        <div v-if="prikazPoruke" class="poruka">{{ poruka }}</div>
    </div>
</div>
</template>

<style scoped>
  body{
        font-family:normal;
    }
    .poruka{
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background-color: rgba(0, 0, 0, 0.8);
        color: white;
        border-radius: 8px;
        z-index: 1000;
        font-size: 25px;
        padding: 30px;
    }
    .idiNaLogin{
        margin-top: 70px;
        border-top: 1px solid black;
    }
    .idiNaLogin button{
        border-radius: 17px;
        padding: 2px 16px;
        background-color: white;
        font-weight: bold;
        padding: 10px;
        cursor: pointer;
        color: black;
    }
    .loginContainer{
        display: flex;
        margin-top: 6%;
    }

    .user-input-wrp {
        position: relative;
    }
    .user-input-wrp .inputText{
        outline: none;
        box-shadow: none ;
        border-radius: 10px;
        padding: 10px 15px;
    }
    .user-input-wrp .inputText:focus{
        border-color: blue;
        border-width: medium medium 1px;
    }
    .user-input-wrp .floating-label {
        position: absolute;
        pointer-events: none;
        top: 28px;
        left: 20px;
        transition: 0.1s ease all;
    }
    .user-input-wrp input:focus ~ .floating-label,
    .user-input-wrp input:not(:focus):valid ~ .floating-label{
        top: 7px;
        left: 10px;
        font-size: 13px;
        opacity: 1;
        background-color: white;
        padding: 3px;
        font-weight: 400;
    }
    .loginContainer{
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
    }
    .login-title{
        font-weight: 700;
        border-bottom: 2px solid black;
    }
    .bttn-container{
        margin-top: 20px;
    }
    .bttn-container button{
        appearance: none;
        background-color: rgba(0, 0, 0, 0.05);
        border: 2px solid #1A1A1A;
        border-radius: 15px;
        box-sizing: border-box;
        color: black;
        cursor: pointer;
        display: inline-block;
        font-size: 18px;
        font-weight: 700;
        line-height: normal;
        margin: 0;
        min-width: 0;
        outline: none;
        padding: 10px 24px;
        text-align: center;
        text-decoration: none;
        transition: all 300ms cubic-bezier(.23, 1, 0.32, 1);
        user-select: none;
        -webkit-user-select: none;
        touch-action: manipulation;
        will-change: transform;
        font-size: 15px;
    }

    .bttn-container button:disabled {
        pointer-events: none;
    }

    .bttn-container button:hover {
        color:black;
        opacity: 0.8;
        box-shadow: rgba(0, 0, 0, 0.25) 0 8px 15px;
        transform: translateY(-2px);
    }

    .bttn-container button:active {
        box-shadow: none;
        transform: translateY(0);
    }
</style>
