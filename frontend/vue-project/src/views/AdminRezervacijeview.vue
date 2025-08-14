<script setup>
    import { ref, onMounted, reactive } from 'vue';
    import axios from 'axios';
    import Bin from '@/components/icons/Bin.vue';

    const adminRezervacijeBuduce = reactive([]);
    const adminRezervacijeProsle = reactive([]);
    const prosleBuduce=ref(true);

    function vratiSveRezervacije() {
        axios.get("http://localhost:3000/buduce/usluge")
            .then((res) => {
                if(res.data.result === "err") {
                    console.error("greska", res.data.message);
                    return;
                } 
                    adminRezervacijeBuduce.splice(0, adminRezervacijeBuduce.length);
                    adminRezervacijeBuduce.push(... res.data.data); 
            });

        axios.get("http://localhost:3000/prosle/usluge")
            .then((res) => {
                if (res.data.result === "err") {
                    console.error("Greška", res.data.message);
                }
                    adminRezervacijeProsle.splice(0, adminRezervacijeProsle.length);
                    adminRezervacijeProsle.push(... res.data.data);
            });
        }


    onMounted(() => {
        vratiSveRezervacije();
    });

    function pretvoriULokalnoVreme(datum) {
        let date = new Date(datum);
        return date.toLocaleString('sr-RS', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit', 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
    }
    function toggleProsleBuduce(){
        prosleBuduce.value=!prosleBuduce.value;
    }

    let prikaziDijalog=ref(false);
    let brisanjeId=ref(null);

    function obrisiUpit(rezId){
        prikaziDijalog.value=true;
        brisanjeId.value=rezId;
    }
    function potvrdiBrisanje(){
        axios.post("http://localhost:3000/delete/buduceRez",{
            id:brisanjeId.value
        }).then((res)=>{
            if(res.data.result==="err"){
                error.value=res.data.message;
                return;
            }
            vratiSveRezervacije();
            
            prikaziDijalog.value=false;
            brisanjeId.value=null;
        })
    }

    function zatvoriDijalog(){
        prikaziDijalog.value=false;
        brisanjeId.value=null;
    }
    
</script>

<template>
    <div>
        <div v-if="prosleBuduce">
            <h2>Predstojece rezervacije</h2>
            <button class="dugme" @click="toggleProsleBuduce">Predji na istekle rezervacije</button>
            <table>
                <thead>
                    <tr>
                        <th>Pocetak</th>
                        <th>Broj Usluga</th>
                        <th>Cena</th>
                        <th>Obrisi</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="rezervacija in adminRezervacijeBuduce" :key="rezervacija.rez_id">
                        <td>{{ pretvoriULokalnoVreme(rezervacija.pocinje) }}</td>
                        <td>{{ rezervacija.broj_usluga }}</td>
                        <td>{{ rezervacija.ukupna_cena }}</td>
                        <td><button @click="obrisiUpit(rezervacija.rez_id)"><Bin/></button></td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div v-else>
            <h2>Istekle rezervacije</h2>
            <button class="dugme" @click="toggleProsleBuduce">Predji na predstojece rezervacije</button>
            <table>
                <thead>
                    <tr>
                        <th>Pocetak</th>
                        <th>Broj Usluga</th>
                        <th>Cena</th>
                        <th>Obrisi</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="rezervacija in adminRezervacijeProsle" :key="rezervacija.rez_id">
                        <td>{{ pretvoriULokalnoVreme(rezervacija.pocinje) }}</td>
                        <td>{{ rezervacija.broj_usluga }}</td>
                        <td>{{ rezervacija.ukupna_cena }}</td>
                        <td><button @click="obrisiUpit(rezervacija.rez_id)"><Bin/></button></td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div v-if="prikaziDijalog" class="dijalogZaBrisanje">
            <div class="dijalogContent">
                <span>Da li ste sigurni da hocete da obrisite ovu rezervaciju?</span>
                <button @click="potvrdiBrisanje" class="potvrdi-brisanje">Da, obrisi</button>
                <button @click="zatvoriDijalog" class="zatvori-dijalog">Otkazi</button>
            </div>
        </div>
    </div>
</template>

<style scoped>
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
    }

    table th, table td {
        padding: 10px 27px;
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
        background-color: #9146ff; 
        color: #fff;
        border: none;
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


    @media (max-width: 430px) {
        table th, table td {
        padding: 5px 3px;
        }
    }
</style>