<script setup>
    import { onMounted,reactive,ref,computed } from 'vue';
    import axios from 'axios';
    import {useRouter} from 'vue-router';
    import Korpa from '@/components/icons/Korpa.vue';
    import Search from '@/components/icons/Search.vue';
    import Like from '@/components/icons/Like.vue';
    import Xbolji from '@/components/icons/Xbolji.vue';
    import Zvezdica from '@/components/icons/Zvezdica.vue';
    import Chat from '@/components/icons/Chat.vue';

    let sveMasaze=reactive([]);
    let pretraga=ref("");
    let porukaZaKorpu = ref("");
    let prikazPoruke = ref(false);
    let blokirajDugme=ref(false);
    let korisnikLajkovi = reactive({});

    let korpa = ref(JSON.parse(sessionStorage.getItem('korpa')) || []);
    let user_id=ref("");

    const router=useRouter();

    let recenzije=reactive({});
    let brojRecenzija=reactive({});
    let prikaziKomentare=reactive({});
    let noviKomentar=ref("");
    let novaOcena = ref("");
    let brojLajkova = reactive({});

    let sortirajRecenzije = ref("");

    onMounted(()=>{
        axios.get("http://localhost:3000/services/masaze")
                .then((res)=>{
                            if(res.data.result==="err"){
                                console.error("greska",res.data.message);
                                return;
                            }
                            console.log("masaze:",res.data.data);
                            sveMasaze.splice(0, sveMasaze.length);
                            sveMasaze.push(... res.data.data);
                        
                        let user=localStorage.getItem("currentUser");
                        if(user === null){
                            return;
                        }
                        user=JSON.parse(user);
                        user_id.value=user.usr_id;

                        axios.get(`http://localhost:3000/lajkovi/${user_id.value}`)
                            .then((res) => {
                                if (res.data.result==="ok") {
                                    res.data.data.forEach(lajk => {
                                        korisnikLajkovi[lajk.usl_id] = true;
                                    });
                                }
                            })

                            let promises = sveMasaze.map(masaza => {
                return Promise.all([
                    axios.get(`http://localhost:3000/recenzije/${masaza.usl_id}`)
                        .then((res) => {
                            if(res.data.result === "ok") {
                                recenzije[masaza.usl_id] =res.data.data;
                            }
                        }),

                    axios.get(`http://localhost:3000/lajkoviBr/${masaza.usl_id}`)
                        .then((res) => {

                            if(Array.isArray(res.data.data)) {
                                brojLajkova[masaza.usl_id] = res.data.data;
                            } else {
                                brojLajkova[masaza.usl_id] =res.data.data;
                            }

                        }).catch((err) => {
                            console.error("greska pri ucitavanju broja lajkova:", err);
                        })
                ]);
            });

            Promise.all(promises).then(()=>{
                sveMasaze.forEach(masaza =>{
                });
            });
        })
    })

    const brUkorpi=computed(()=>{
        return korpa.value.length;

    })

    function izracunajMinute2(minuta){
        let sati=Math.floor(minuta/60);
        let minuti=minuta%60;
        return `${sati}h ${minuti}m`;
    }
    const sortiraneRecenzije = computed(() => {
        return (usl_id) => {
            let recs = recenzije[usl_id] || [];
            if (sortirajRecenzije.value === 'najvece') {
                return [...recs].sort((a, b) => b.rec_ocena - a.rec_ocena);
            } else if (sortirajRecenzije.value === 'najmanje') {
                return [...recs].sort((a, b) => a.rec_ocena - b.rec_ocena);
            }
            return recs;
        };
    });

    function dodajUKorpu(masaza) {
        //jel ste sigurni button
        if(blokirajDugme.value){return};
        blokirajDugme.value=true;

        korpa.value.push(masaza);
        sessionStorage.setItem('korpa', JSON.stringify(korpa.value));
        
        prikazPoruke.value=true;
        porukaZaKorpu.value="Dodavanje stavke...";
        setInterval(()=>{
            porukaZaKorpu.value="";
            prikazPoruke.value=false;
            blokirajDugme.value=false;
        },1300);
    }
    function prikaziKorpu() {
        router.push('/zakazivanja');
    }

    function vremeOdDatuma(datum) {
        let sada = new Date();
        let recenzijaDatum = new Date(datum);
        let razlika = sada - recenzijaDatum;

        let sekunde = Math.floor(razlika / 1000);
        let minuti = Math.floor(sekunde / 60);
        let sati = Math.floor(minuti / 60);
        let dani = Math.floor(sati / 24);

        if (dani > 0) {
            return `${dani}d`;
        } else if (sati > 0) {
            return `${sati}h`;
        } else if (minuti > 0) {
            return `${minuti}m`;
        } else {
            return `${sekunde}s`;
        }
    }

    let sortirajPo=ref("");

    const filteredItems = computed(() => {
        let filtered = sveMasaze.filter(item =>
            item.usl_naziv.toLowerCase().includes(pretraga.value.toLowerCase())
        );

        if (sortirajPo.value === 'cena-asc') {
            return filtered.sort((a, b) => a.usl_cena - b.usl_cena);
        } else if (sortirajPo.value === 'cena-desc') {
            return filtered.sort((a, b) => b.usl_cena - a.usl_cena);
        } else if (sortirajPo.value === 'trajanje-asc') {
            return filtered.sort((a, b) => a.usl_vremetrajanja - b.usl_vremetrajanja);
        } else if (sortirajPo.value === 'trajanje-desc') {
            return filtered.sort((a, b) => b.usl_vremetrajanja - a.usl_vremetrajanja);
        } else if (sortirajPo.value === 'najstarije-asc') {
            return filtered.sort((a, b) => a.usl_id - b.usl_id);
        }
        
        return filtered;
    });
    const brojPronadjenihStavki=computed(()=>{
        if(filteredItems.value.length===1){
            return "Pronadjena je 1 usluga";
        }
        else{
            return `Pronadjene su ${filteredItems.value.length} usluge`;
        }
        
    })
    const ukupanBrojUsluga=computed(()=>{
        return sveMasaze.length;
    })

    function toggleKomentari(usl_id) {
    prikaziKomentare[usl_id] = !prikaziKomentare[usl_id];
    
    if (prikaziKomentare[usl_id] && !brojRecenzija[usl_id]) {
        axios.get(`http://localhost:3000/recenzijeBr/${usl_id}`)
            .then((res) => {
                brojRecenzija[usl_id] = res.data.data;
            })
            .catch((err) => {
                console.error("Greška pri učitavanju broja recenzija:", err);
            });
    }
}
    function cancelAction(usl_id){
        prikaziKomentare[usl_id]=false;
    }
    function dodajRecenziju(usl_id) {
        axios.post('http://localhost:3000/recenzije', {
            usl_id,
            usr_id: user_id.value,
            rec_sadrzaj: noviKomentar.value,
            rec_ocena: novaOcena.value
        }).then((res) => {
            if (res.data.result ==="ok") {
                if (!recenzije[usl_id]) recenzije[usl_id] = [];

                let user = JSON.parse(localStorage.getItem("currentUser"));
                 let korisnickoIme = user ? user.usr_ime : "Anonimni"

                recenzije[usl_id].push({
                    usr_ime:korisnickoIme,
                    rec_sadrzaj: noviKomentar.value,
                    rec_ocena: novaOcena.value,
                    rec_datum: new Date().toISOString()
                });
                noviKomentar.value = "";
                novaOcena.value = 1;
            }
        });
    }

function dodajLajk(usl_id) {
    axios.post('http://localhost:3000/lajkovi', {
        usr_id: user_id.value,
        usl_id
    }).then((res) => {
        if(res.data.result==="err"){
            console.log("error",res.data.message);
            return;
        }
        if (res.data.result === "ok") {
            if(res.data.action==="like"){
                brojLajkova[usl_id] = (brojLajkova[usl_id] || 0) + 1;
                korisnikLajkovi[usl_id] = true;
            }
            else if(res.data.action==="unlike"){
                brojLajkova[usl_id] = (brojLajkova[usl_id] || 0) - 1;
                korisnikLajkovi[usl_id] = false;
            }
        }
    });
}

function ispisRecenzija(id){
    if(id===0){
        return "Ova usluga nema recenzije";
    }
    else if(id===1){
        return "1 recenzija";
    }
    else {
        return `${id} recenzije`;
    }
}
const absolutnaPutanjaSlike = (relativnaPutanja) => {
    return `http://localhost:3000/${relativnaPutanja}`;
};

</script>
<template>
    <div>
        <div v-if="prikazPoruke" class="porukaZaKorpu">{{ porukaZaKorpu }}</div>
        <div class="prikaziKorpu">
            <Search class="search-icon"/>
            <input v-model="pretraga" type="text" class="searchInput">
            
            <select class="select-klasa" v-model="sortirajPo">
                <option value="">Najnovije</option>
                <option value="najstarije-asc">Najstarije</option>
                <option value="cena-asc">Najjeftinije</option>
                <option value="cena-desc">Najskuplje</option>
                <option value="trajanje-asc">Najkrace trajanje usluge</option>
                <option value="trajanje-desc">Najduze trajanje usluge</option>
            </select>
            <button @click="prikaziKorpu"><Korpa/>({{ brUkorpi }})</button>
        </div>
        <p v-if="pretraga">{{ brojPronadjenihStavki }}</p>
        <p v-else>Ukupno pronađeno usluga: {{ ukupanBrojUsluga }}</p>
        <div class="cards">
            <div v-for="masaza in filteredItems" class="card" :key="masaza.usl_id">
                <div class="imageContainer">
                    <img :src="masaza.usl_slika?absolutnaPutanjaSlike(masaza.usl_slika):'https://html-color.org/F3EFF0.jpg'"  alt="Slika" style="width:100%">
                    <p class="title">{{ masaza.usl_naziv }}</p>
                    <p class="price">{{ masaza.usl_cena }} RSD</p>
                </div>
                <div class="card-content">
                
                <details>
                    <summary>Opis</summary>
                        <p class="opisMasaze"> {{ masaza.usl_opis }}</p>
                </details>
                
                <p>Trajanje {{ izracunajMinute2(masaza.usl_vremetrajanja) }}</p>
                
                    <button class="dodajUkorpu" @click="dodajUKorpu(masaza)" style="width: 100%;">Dodaj u korpu</button>
                    
                    <div class="ikone">
                        <Chat class="comment-icon" @click="toggleKomentari(masaza.usl_id)"></Chat>
                        <div class="ikone-bttn">
                            <button :class="{ 'liked': korisnikLajkovi[masaza.usl_id] }" @click="dodajLajk(masaza.usl_id)">
                                <Like :class="{ 'liked': korisnikLajkovi[masaza.usl_id] }"/>
                            </button>
                            <span>{{brojLajkova[masaza.usl_id] || 0 }}</span>
                        </div>
                    </div>
                    
                    <div v-if="prikaziKomentare[masaza.usl_id]" class="recenzije">
                        <transition name="slide-up">
                            <div class="recenzije-container">
                                <div class="x-bolji-container">
                                    <div class="naslov-recenzije">{{ ispisRecenzija(brojRecenzija[masaza.usl_id]) }} </div>
                                    <div @click="cancelAction(masaza.usl_id)" class="x-bolji"><Xbolji/></div>

                                    <select v-model="sortirajRecenzije">
                                        <option value="">Bez sortiranja</option>
                                        <option value="najvece">Najvece ocene</option>
                                        <option value="najmanje">Najmanje ocene</option>
                                    </select>

                                    <textarea v-model="noviKomentar" placeholder="Ostavite komentar za ovu uslugu..."></textarea>
                                    <input class="input-recenzija" v-model="novaOcena" type="number" min="1" max="5" placeholder="Ocena (1-5)">
                                    <button class="bttn-recenzija" @click="dodajRecenziju(masaza.usl_id)">Dodaj recenziju</button>
                                    <ol>
                                        <li v-for="rec in sortiraneRecenzije(masaza.usl_id)" :key="rec.rec_id">
                                            <strong>{{ rec.usr_ime }}</strong>
                                            <span v-for="n in rec.rec_ocena" :key="n" class="">
                                                <Zvezdica class="zvezdica-icon" />
                                            </span>
                                            <small class="vreme-od-datuma">{{ vremeOdDatuma(rec.rec_datum) }}</small>
                                             <br>
                                            
                                            <div class="rec-sadrzaj">{{ rec.rec_sadrzaj }} </div>
                                            

                                        </li>
                                    </ol>
                                </div>
                            </div>
                        </transition>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<style scoped>
.rec-sadrzaj{
    font-size: 14px;
}
.select-klasa{
    position: relative;
    left: 20%;
    top: 0;
}
.naslov-recenzije{
    font-weight: 500;
    font-size: 25px;
    margin-bottom: 15px;
}
.recenzije-container li{
    border: 1px solid #a8a8a8;
}
li svg{
    cursor:none;
}

.vreme-od-datuma{
    font-size: 14px;
    color: #a8a8a8;
    margin-left: 2px;
}
.zvezdica-icon{
    margin-right: 1px;
}
   .slide-up-enter-active, .slide-up-leave-active {
    transition: all 0.3s ease;
}

.slide-up-enter-from, .slide-up-leave-to {
    transform: translateY(100%);
    opacity: 0;
}

.slide-up-enter-to, .slide-up-leave-from {
    transform: translateY(0%);
    opacity: 1;
}

.recenzije {
    position: fixed;
    left: 50%;
    bottom: 0; /* Start from the bottom */
    transform: translateX(-50%);
    background-color: white;
    color: black;
    border-radius: 8px;
    z-index: 1000;
    font-size: 25px;
    padding: 30px;
    width: 80%; /* Adjusted for better mobile view */
    max-height: 70%;
    overflow-y: auto;
    border: 3px solid grey;
}

    .x-bolji-container{
        position: relative;
    }
    .x-bolji{
        position: absolute;
        top: 0;
        right: 0;
        padding: 2px 5px;
    }
    .x-bolji svg{
        color:black;
    }
    .cards{
        position: relative;
    }
    .bttn-recenzija{
        background-color:silver;
        font-size: 14px;
        padding: 9px;
        border-radius: 10px;
    }
    .input-recenzija{
        width: 100%;
        height: 30px;
    }
    button, svg{
        outline: none;
        border: none;
        cursor: pointer;
    }
    .liked{
        color:red;
    }
    .ikone {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px;
    }
    .recenzije {
        margin-top: 10px;
    }
    .recenzije textarea {
        width: 100%;
        margin-top: 5px;
    }
    .opisMasaze{
        color: grey;
    }
    .porukaZaKorpu{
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
    .prikaziKorpu{
        position: relative;
        display: flex;
        justify-content: space-between;
        text-align: center;
    }
    .search-icon{
        position: absolute;
        padding-top: 2px;
    }
    .prikaziKorpu button{
        background-color:none;
        border: none;
        padding: 2px 10px;
        border-radius: 12px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        margin: 4px 2px;
        cursor: pointer;
        z-index: 20;
    }
    .imageContainer{
        width: 100%;
        height: 40%;
        margin-bottom: 5px;
        font-weight: 500;
    }
    .imageContainer img{
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    .card {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        width: 100%;
        height: auto;
        box-sizing: border-box;
        word-break: break-word;

        margin: 10px 0px;
        text-align: center;
        font-family: arial;
        background-color: rgb(241, 241, 241);
        transition: all 0.3s ease;
    }
    
    .price {
        color: black;
        font-size: 14px;
        padding-bottom: 3px;
    }
    .allert{
        text-align: center;
        font-weight: 700;
    }
    .title {
        font-size: 16px;
        font-weight: 500;
    }

    .card .dodajUkorpu {
        border: none;
        outline: 0;
        padding: 12px;
        color: white;
        background-color: #000;
        text-align: center;
        cursor: pointer;
        width: 100%;
        font-size: 14px;
    }
    .card button:hover {
        opacity: 0.7;
    }
    .cards{
        display:grid;
        grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
        gap:5px;
    }
    @media (max-width:500px){
        .cards{
            grid-template-columns:1fr 1fr;
        }
        .title{
            font-size: 14px;
        }
        .price{
            font-size: 14px;
        }
        .imageContainer{
            font-size: 16;
            height: 40%;
        }
        .prikaziKorpu button{
        width: 30%;
        padding: 2%;
        border-radius: 12px;
        height: 50px;
    }
    .prikaziKorpu{
        display: flex;
        flex-direction: column;
    }
    .prikaziKorpu input, .prikaziKorpu select{
            height: 40px;
            padding-left: 20px;
        }
    
    .card .dodajUkorpu{
        font-size: 14px;
    }
    .recenzije{
        padding: 4px;
        font-size: 22px;
    }
    .recenzije ul{
        width: 100%;
    }
    .recenzije li{
        margin: 0;
    }


    }
    @media (min-width:1024px){
        .cards{
            grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
        }
        .title {
            font-size: 18px;
        }

        .price {
            font-size: 16px;
        }

        .korpaButton {
            font-size: 14px;
        }
        .prikaziKorpu{
            display: flex;
        }
        .prikaziKorpu button{
            padding:3px 20px;
        }
        .recenzije{
            width: 73%;
        }
    }
    @media (max-width:920px){
        .select-klasa{
        position: relative;
        left: 0;
        top: 0;
        }
    }
    @media (max-width:300px) {
        .prikaziKorpu button{
        width: 40%;
        padding: 2%;
        border-radius: 12px;
        height: 50px;
        }
        .prikaziKorpu{
            display: flex;
            flex-direction: column;
        }
        .prikaziKorpu input{
            height: 40px;
        }
        .dodajUkorpu{
            font-size: 12px;
        }
    }
    @media (max-width:700px){
        .recenzije{
            width: 100%;
        }
    }
    @media (max-width:350px){
        .imageContainer{
            height: 35%;
        }
    }
    @media (max-width:290px){
        .imageContainer{
            height: 30%;
        }
    }
    @media (max-width:250px){
        .imageContainer{
            height: 23%;
        }
    }
    
</style>