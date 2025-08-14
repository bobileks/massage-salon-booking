<script setup>
    import {ref,defineEmits} from "vue";
    import axios from "axios";
    import { useRouter } from "vue-router";

    const emit=defineEmits(["loggedin"]);

    let email=ref("");
    let password=ref("");
    let error=ref("");
    let router=useRouter();

    function idiNaPocetnu(){
        router.push('/');
    }

    function doLogin(){
        if(email.value.length<1 || password.value.length<1){
            error.value="unesite podatke";
            return;
        }
        axios.post("http://localhost:3000/login",{
            email:email.value,
            pass:password.value
        }).then((res)=>{
            if(res.data.result==="err"){
                error.value=res.data.message;
                return;
            }
            let userData=res.data.data;
            console.log("uspesno ulogovan",userData);
            localStorage.setItem("currentUser",JSON.stringify(userData));
            emit("loggedin",userData);
            idiNaPocetnu();
        })
    }


</script>

<template>
    <div>
        <div class="loginContainer">
            <h3 class="login-title">Prijava</h3>
            <div class="user-input-wrp">
                <br/>
                <input @keydown.enter="doLogin" v-model="email" type="text" class="inputText" required/>
                <span class="floating-label">Email adresa</span>
            </div>
            <div class="user-input-wrp">
                <br/>
                <input @keydown.enter="doLogin" v-model="password" type="password" class="inputText" required/>
                <span class="floating-label">Sifra</span>
            </div>
            <div v-if="error.length>0">
                {{ error }}
            </div>
            <div class="bttn-container">
                <button class="login-button" @click="doLogin">Prijavi se</button>
            </div>
        </div>
    </div>
</template>

<style scoped>
    body{
        font-family:normal;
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
        color: #3B3B3B;
        cursor: pointer;
        display: inline-block;
        font-size: 16px;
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
        font-size: 16px;
    }

    .bttn-container button:disabled {
        pointer-events: none;
    }

    .bttn-container button:hover {
        color: black;
        opacity: 0.8;
        box-shadow: rgba(0, 0, 0, 0.25) 0 8px 15px;
        transform: translateY(-2px);
    }

    .bttn-container button:active {
        box-shadow: none;
        transform: translateY(0);
    }
    
</style>