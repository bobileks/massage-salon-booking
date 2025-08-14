<script setup>
    import { onMounted,reactive,computed,ref } from 'vue';
    import axios from 'axios';
    import {useRouter} from 'vue-router';
    import Search from '@/components/icons/Search.vue';

    let sveMasaze=reactive([]);
    let pretraga=ref("");
    const router=useRouter();
    let sortirajPo=ref("");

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
            })
    })

    function izracunajMinute2(minuta){
        let sati=Math.floor(minuta/60);
        let minuti=minuta%60;
        return `${sati}h ${minuti}m`;
    }
    function idiNaRegistraciju(){
        router.push('/registracija');
    }
    function idiNaLogin(){
        router.push('/login');
    }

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
            return `Pronadjena je 1 usluga`;
        }
        else{
            return `Pronadjene su ${filteredItems.value.length} usluge`;
        }
        
    })
    const absolutnaPutanjaSlike = (relativnaPutanja) => {
        return `http://localhost:3000/${relativnaPutanja}`;
    };
</script>
<template>
    <div>
        <div class="allert">Ako zelite da zakazete vas termin trebate da se registrujete i prijavite</div>
        <div class="bttn-container">
            <button @click="idiNaRegistraciju">Registracija</button>
            <button @click="idiNaLogin">Prijava</button>
        </div>
        <div class="prikaziKorpu">
            <Search class="search-icon"/>
            <input placeholder="Pretrazi" v-model="pretraga" type="text" class="searchInput">
            <select class="select-klasa" v-model="sortirajPo">
                <option value="">Najnovije</option>
                <option value="najstarije-asc">Najstarije</option>
                <option value="cena-asc">Najjeftinije</option>
                <option value="cena-desc">Najskuplje</option>
                <option value="trajanje-asc">Najkrace trajanje usluge</option>
                <option value="trajanje-desc">Najduze trajanje usluge</option>
            </select>
        </div>
        <p v-if="pretraga">{{ brojPronadjenihStavki }}</p>
        <div class="cards">
            <div v-for="masaza in filteredItems" class="card" :key="masaza.usl_id">
                <div class="imageContainer">
                    <img :src="masaza.usl_slika?absolutnaPutanjaSlike(masaza.usl_slika):'https://html-color.org/F3EFF0.jpg'"  alt="Slika" style="width:100%">
                    <p class="title">{{ masaza.usl_naziv }}</p>
                    <p class="price">{{ masaza.usl_cena }} RSD</p>
                </div>
                <div>
                
                <details>
                    <summary>Opis</summary>
                        <p class="opisMasaze"> {{ masaza.usl_opis }}</p>
                </details>
                
                
                <p>Trajanje {{ izracunajMinute2(masaza.usl_vremetrajanja) }}</p>

                </div>
            </div>
        </div>
    </div>
</template>
<style scoped>
    .bttn-container{
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;
        
    }
    .bttn-container button{
    appearance: none;
    background-color: rgba(0, 0, 0, 0.02);
    border: 2px solid #1A1A1A;
    border-radius: 20px;
    box-sizing: border-box;
    color: #3B3B3B;
    cursor: pointer;
    display: inline-block;
    font-size: 14px;
    font-weight: 500;
    line-height: normal;
    margin: 0;
    outline: none;
    padding: 11px 24px;
    text-align: center;
    text-decoration: none;
    transition: all 300ms cubic-bezier(.23, 1, 0.32, 1);
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
    will-change: transform;
    font-size: 17px;
    }

    .bttn-container button:disabled {
        pointer-events: none;
    }

    .bttn-container button:hover {
        color: #fff;
        background-color: #1A1A1A;
        box-shadow: rgba(0, 0, 0, 0.25) 0 8px 15px;
        transform: translateY(-2px);
    }

    .bttn-container button:active {
        box-shadow: none;
        transform: translateY(0);
    }
    
    .opisMasaze{
        color: grey;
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
    .prikaziKorpu input{
        width: 35%;
        padding: 15px 18px;
        border-radius: 12px;
        height: 50px;
    }
    .imageContainer{
        width: 100%;
        height: 55%;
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
        transition: all 0.5s ease;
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
    .cards .card:hover{
        transform: scale(1.02);
        border-radius: 12px;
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
        .prikaziKorpu input{
        width: 50%;
        padding: 15px 18px;
        border-radius: 12px;
        height: 50px;
    }
    .card .dodajUkorpu{
        font-size: 14px;
    }
    .bttn-container button{
        width: 40%;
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
        .bttn-container button{
            width: 50%;
        }
    }
    @media (max-width:350px) {
        .imageContainer{
            height: 48%;
        }
    }
    @media (max-width:250px) {
        .imageContainer{
            height: 40%;
        }
    }
</style>