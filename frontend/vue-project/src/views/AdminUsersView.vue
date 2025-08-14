<script setup>
    import { ref, onMounted, reactive, computed } from 'vue';
    import axios from 'axios';
    import Search from '@/components/icons/Search.vue';
    
    let users=reactive([]);
    let error=ref("");

    function uzmiUsere(){
        axios.get("http://localhost:3000/users")
        .then((res)=>{
            if(res.data.result==="err"){
                error.value=res.data.message;
                console.error(res.data.message);
                return;
            }
            console.log("users...",res.data.data);
            users.splice(0, users.length);
            users.push(... res.data.data);

        }).catch((err)=>{
            error.value=err;
            console.log("catch err,",err);
        })
    }
    onMounted(()=>{
       uzmiUsere();
    })
    let izmenaKorisnika=reactive({
        usr_id:null,
        usr_email:'',
        usr_ime:'',
        usr_level:'',
        usr_banovan:0
    });

    let prikaziDijalog=ref(false);
    let brisanjeId=ref(null);
    let prikaziDijalogZaBrisanje=ref(false);
    let pretraga=ref("");

    function zatvoriIzmenu(){
        prikaziDijalog.value=false;
        prikaziDijalogZaBrisanje.value=false;
        brisanjeId.value=null;
    }
    function prikaziIzmenuKorisnika(user) {
        izmenaKorisnika.usr_id = user.usr_id;
        izmenaKorisnika.usr_email = user.usr_email;
        izmenaKorisnika.usr_ime = user.usr_ime;
        izmenaKorisnika.usr_level = user.usr_level;
        izmenaKorisnika.usr_banovan=user.usr_banovan;

        prikaziDijalog.value=true;
    }

    function zatvoriDijalogZaBrisanje(){
        prikaziDijalogZaBrisanje.value=false;
        brisanjeId.value=null;
    }

    function potvrdiIzmenuKorisnika() {
        axios.post("http://localhost:3000/updateUser", {
            usr_id: izmenaKorisnika.usr_id,
            usr_email: izmenaKorisnika.usr_email,
            usr_ime: izmenaKorisnika.usr_ime,
            usr_level: izmenaKorisnika.usr_level,
            usr_banovan: izmenaKorisnika.usr_banovan
        }).then((res) => {
            if (res.data.result === "err") {
                error.value = res.data.message;
                return;
            }

            prikaziDijalog.value = false;
            brisanjeId.value=null;
            uzmiUsere();
        }).catch((err) => {
            error.value = err;
            console.log("catch err,", err);
        });
    }

    function banStatus(br){
        if(br===0){
            return "Nije banovan"
        }
        else{
            return "Banovan"
        }
    }
    function levelStatus(br){
        if(br===1){
            return "Admin"
        }
        else{
            return "Korisnik"
        }
    }

    const filteredItems = computed(() => {
        return users.filter(item =>
            item.usr_email.toLowerCase().includes(pretraga.value.toLowerCase()) || 
            item.usr_id.toString().includes(pretraga.value)
        )
    });
</script>

<template>
    <div v-if="users.length > 0">
        <div class="pretraga">
            <Search/>
            <input v-model="pretraga" type="text" class="searchInput">
        </div>
        <table>
            <thead>
                <tr>
                    <th>Id</th>
                    <th>Email</th>
                    <th>Ime</th>
                    <th>Level</th>
                    <th>Ban</th>
                    <th>Edit</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="user in filteredItems" :key="user.usr_id">
                    <td><span class="usr_id-klasa">{{ user.usr_id }}</span></td>
                    <td>{{ user.usr_email }}</td>
                    <td>{{ user.usr_ime }}</td>
                    <td>{{ levelStatus(user.usr_level) }}</td>
                    <td>{{ banStatus(user.usr_banovan) }}</td>
                    <td>
                        <button @click="prikaziIzmenuKorisnika(user)">Izmeni</button>
                    </td>
                </tr>
            </tbody>
        </table>

        <div v-if="prikaziDijalog" class="dijalogZaBrisanje">
            <div class="dijalogContent">
                <label>Email  </label>
                <div>{{ izmenaKorisnika.usr_email }}</div><br>

                <label>Ime  </label>
                <input v-model="izmenaKorisnika.usr_ime" type="text" /><br>

                <label>Level  </label>
                <select v-model="izmenaKorisnika.usr_level">
                    <option value="1">Admin</option>
                    <option value="2">Korisnik</option>
                </select><br>
                <label>Banovan </label>
                <select v-model="izmenaKorisnika.usr_banovan">
                    <option value="0">Nije banovan</option>
                    <option value="1">Banovan</option>
                </select><br><br>


                <button class="bttn-potvrdi" @click="potvrdiIzmenuKorisnika">Potvrdi</button>
                <button class="bttn-otkazi" @click="zatvoriIzmenu">Otkazi</button>
            </div>
        </div>
    </div>

  <div v-else>
    Nepostoji nijedan korisnik trenutno!
  </div>
</template>

<style scoped>

    .usr_id-klasa{
        font-weight: 700;
    }
    .searchInput{
        padding: 8px 5px;
        margin: 3px 0;
    }
    .dijalogContent select{
        padding: 3px;
    }
    .bttn-otkazi{
        background-color: white;
        color:black;
    }
    .bttn-potvrdi{
        background-color: red;
        color: white;
    }
    .dugme{
        background-color: #e4deec;
        color: whitesmoke;
        box-shadow: rgba(50, 50, 93, 0.25) 0px 30px 60px -12px inset, rgba(0, 0, 0, 0.3) 0px 18px 36px -18px inset;
        padding:3px 4px;
    }
    table {
        width: 100%;
        border-collapse: collapse;
        border: 1px solid black;
        overflow-x: auto;
        white-space: nowrap;
    }

    table th, table td {
        padding: 10px 5px;
        border: 1px solid black;
    }
    thead:nth-child(1) {background-color: #f0f0ff;}
    .dijalogZaBrisanje {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    }
    td{
        font-weight: 400;
    }
    .dijalogContent{
        background-color: #fff;
        border-radius: 12px;
        padding: 20px;
        width: 400px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        text-align: center;
    }
    .dijalogContent span {
        font-size: 16px;
        margin-bottom: 20px;
    }
    .dijalogContent button {
        border-radius: 4px;
        padding: 7px 12px;
        font-size: 16px;
        cursor: pointer;
        margin: 0 10px;
        transition: background-color 0.3s;
    }
    .dijalogContent button.potvrdi-brisanje{
        background-color: red;
        border: 1px solid black;
        color:white;
        box-shadow: none;
    }
    .dijalogContent button.zatvori-dijalog{
        background-color: white;
        border: 1px solid black;
        color: black;
        box-shadow: none;
        border-radius: 8px;
    }
    .dijalogContent button.potvrdi-brisanje:hover{
        background-color: rgba(255, 0, 0, 0.377);
    }
    table button{
        width: 100%;
        font-size: 15px;
        background-color: #f0f0ff;
        color: black;
    }


    @media (max-width: 500px) {
        table th, table td {
        padding: 10px 5px;
        }
    }
    @media (max-width: 380px) {
        table th, table td {
            padding: 0;
        }
    }
    @media (max-width: 580px) {
    table, thead, tbody, th, td, tr {
        display: block; /* Svaki red je zaseban blok */
    }

    thead {
        display: none; /* Sakrijte zaglavlja tabele */
    }

    tr {
        margin-bottom: 15px;
        border: 3px solid black;
        border-collapse: collapse;
    }

    td {
        display: flex;
        justify-content: space-between;
        padding: 8px;
        border-bottom: 1px solid #ddd;
    }
}
</style>