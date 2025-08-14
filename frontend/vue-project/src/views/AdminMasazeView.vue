<script setup>
    import { onMounted,reactive,ref,computed } from 'vue';
    import axios from 'axios';
    import {useRouter} from 'vue-router';
    import Search from '@/components/icons/Search.vue';
    import Hide from '@/components/icons/Hide.vue';
    import Plus from '@/components/icons/Plus.vue';
    import Minus from '@/components/icons/Minus.vue';
    import Xbolji from '@/components/icons/Xbolji.vue';

    let sveMasaze=reactive([]);
    let pretraga=ref("");
    let porukaZaMenjanje = ref("");
    let prikazPoruke = ref(false);
    let editMode = ref({});
    let error=ref("");
    let dodajUsluguPanel=ref(false);

    let novaMasaza=reactive({
        usl_slika: '',
        usl_naziv: '',
        usl_opis: '',
        usl_cena: '',
        usl_vremetrajanja: ''
    });
    function toggleAddPanel() {
        dodajUsluguPanel.value=true;
    }
    function toggleHidePanel(){
        dodajUsluguPanel.value=false;
    }

    let korpa = ref(JSON.parse(localStorage.getItem('korpa')) || []);

    const router=useRouter();

    function uzmiUsluge(){
        axios.get("http://localhost:3000/services/masaze")
                .then((res)=>{
                if(res.data.result==="err"){
                    console.error("greska",res.data.message);
                    return;
                }
                console.log("masaze:",res.data.data);
                sveMasaze.splice(0, sveMasaze.length);
                sveMasaze.push(... res.data.data);
            });
    }

    onMounted(()=>{
        uzmiUsluge();
    })
    const brUkorpi=computed(()=>{
        return korpa.value.length;

    })

    function izracunajMinute2(minuta){
        let sati=Math.floor(minuta/60);
        let minuti=minuta%60;
        return `${sati} sat${sati !==1 ?"i":""} ${minuti} minut${minuti !==1?"a":"a"}`;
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
            return `Pronadjena je 1 usluga`;
        }
        else{
            return `Pronadjene su ${filteredItems.value.length} usluge`;
        }
        
    })
    function sakrijUslugu(masazaId){
        editMode.value[masazaId]=false;
    }

    function edit(masazaId){
        editMode.value[masazaId]=true;
    }
    function sacuvajPromene(masaza){
        const formData = new FormData();
        formData.append('id', masaza.usl_id);
        formData.append('naziv', masaza.usl_naziv);
        formData.append('opis', masaza.usl_opis);
        formData.append('cena', masaza.usl_cena);
        formData.append('vremetrajanja', masaza.usl_vremetrajanja);

        const fileInput = document.querySelector('input[type="file"]');
        if (fileInput && fileInput.files[0]) {
            formData.append('file', fileInput.files[0]);
        } else if (masaza.usl_slika) {
        formData.append('slika', masaza.usl_slika);
    }
        
        formData.forEach((value, key) => {
            console.log(key, value);
        });

        axios.post("http://localhost:3000/update/masaze",formData,{
            headers:{
                'Content-Type':'multipart/form-data'
            }
        })
        .then((res)=>{ 
            if(res.data.result==="err"){
                console.error("greska",res.data.message);
                return;
            }
            prikazPoruke.value=true;
            porukaZaMenjanje.value="Menjanje podataka";
            setInterval(()=>{
                porukaZaMenjanje.value="";
                prikazPoruke.value=false;
            },1500);
            editMode.value[masaza.usl_id]=false;
            uzmiUsluge();
        }).catch((err)=>{
            console.error("err je",err);
        })
    }

    function dodajNovuMasazu(){
        if (!novaMasaza.usl_naziv || !novaMasaza.usl_opis || !novaMasaza.usl_cena || !novaMasaza.usl_vremetrajanja) {
            error.value = "niste uneli sve podatke";
            return;
        }

        const formData = new FormData();
        formData.append('naziv', novaMasaza.usl_naziv);
        formData.append('opis', novaMasaza.usl_opis);
        formData.append('cena', novaMasaza.usl_cena);
        formData.append('vremetrajanja', novaMasaza.usl_vremetrajanja);

        const fileInput = document.querySelector('input[type="file"]');
        if (fileInput && fileInput.files[0]) {
            formData.append('file', fileInput.files[0]);
        } else {
            formData.append('slika', novaMasaza.usl_slika);
        }
        

        axios.post("http://localhost:3000/insert/masaze",formData,{
            headers:{
                'Content-Type': 'multipart/form-data'
            }
        }).then((res)=>{
            if(res.data.result==="err"){
                error.value=res.data.message;
                return;
            }

            sveMasaze.push({
                usl_id:res.data.insertId,
                usl_slika:novaMasaza.usl_slika,
                usl_naziv:novaMasaza.usl_naziv,
                usl_opis: novaMasaza.usl_opis,
                usl_cena: novaMasaza.usl_cena,
                usl_vremetrajanja: novaMasaza.usl_vremetrajanja
            });
            novaMasaza.usl_slika = '';
            novaMasaza.usl_naziv = '';
            novaMasaza.usl_opis = '';
            novaMasaza.usl_cena = '';
            novaMasaza.usl_vremetrajanja = '';

            toggleHidePanel();
            uzmiUsluge();
        }).catch((err)=>{
            console.error("err u dodavanju nove masaze",err);
        })
    }
    function normalizePath(path) {
        return path.replace(/\\/g, '/');
    }
    // input file za slike 
    function handleFileUpload(type, event) {
        const file = event.target.files[0];
        const formData = new FormData();
        formData.append('file', file);

        axios.post('http://localhost:3000/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }).then(res => {
            const normalizedFilePath = normalizePath(res.data.filePath);
            if (type === 'nova') {
                novaMasaza.usl_slika = normalizedFilePath;
            } else if (type === 'edit') {
                editMode.value.usl_slika = normalizedFilePath;
            }
                masaza.usl_slika=normalizedFilePath;
        }).catch(error => {
            console.error('Upload failed:', error);
        });
    }
    
    


    let prikaziDijalog=ref(false);
    let brisanjeId=ref(null);

    function obrisi(masazaId){
        prikaziDijalog.value=true;
        brisanjeId.value=masazaId;
    }
    function zatvoriDijalog(){
        prikaziDijalog.value=false;
        brisanjeId.value=null;
    }
    function potvrdiBrisanje(){
        axios.post("http://localhost:3000/delete/masaze",{
            id:brisanjeId.value
        }).then((res)=>{
            if(res.data.result==="err"){
                error.value=res.data.message;
                return;
            }
            uzmiUsluge();
            
            prikaziDijalog.value=false;
            brisanjeId.value=null;
        })
    }

    const absolutnaPutanjaSlike = (relativnaPutanja) => {
    return `http://localhost:3000/${relativnaPutanja}`;
};
</script>
<template>
    <div>
        <div v-if="prikazPoruke" class="porukaZaMenjanje">{{ porukaZaMenjanje }}</div>
        <!--dodavanje nove usluge-->
        <div class="bttn-cont">
            <button v-if="dodajUsluguPanel===false" @click="toggleAddPanel"><Plus/></button>
            <button v-if="dodajUsluguPanel===true" @click="toggleHidePanel"><Minus/></button>
        </div>
        <div v-if="dodajUsluguPanel" class="nova-usluga">
            <h2>Dodaj novu uslugu</h2>
            <div class="edit-section">
                <p>Slika:</p>
                <input type="file" @change="handleFileUpload('nova',$event)"/>
            </div>
            <div class="edit-section">
                <p>Naziv</p>
                <input v-model="novaMasaza.usl_naziv" type="text"/>
            </div>
            <div class="edit-section">
                <p>Opis:</p>
                <input v-model="novaMasaza.usl_opis" type="text"/>
            </div>
            <div class="edit-section">
                <p>Cena:</p>
                <input v-model="novaMasaza.usl_cena" type="number"/>
            </div>
            <div class="edit-section">
                <p>Vreme trajanja u minutima:</p>
                <input v-model="novaMasaza.usl_vremetrajanja" type="number"/>
            </div>
            <button class="dodaj-uslugu sacuvaj-promene" @click="dodajNovuMasazu">Dodaj uslugu</button>
            {{ error }}
        </div>
        
        <div class="prikaziKorpu">
            <Search class="search-icon"/>
            <input v-model="pretraga" placeholder="Pretrazi" type="text" class="searchInput">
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

        <!--prikaz usluga-->
        <div class="cards">
            <div v-for="masaza in filteredItems" :key="masaza.usl_id">
                
                <div v-if="editMode[masaza.usl_id]" class="cardEdit">
                    <div class="edit-section slika-padding">
                        <p>Slika:</p>
                        <input type="file" @change="handleFileUpload('edit', $event)" />
                    </div>
                    <div class="edit-section">
                        <p>Naziv:</p>
                        <input v-model="masaza.usl_naziv" type="text"/>
                    </div>
                    <div class="edit-section">
                        <p>Opis:</p>
                        <input v-model="masaza.usl_opis" type="text"/>
                    </div>
                    <div class="edit-section">
                        <p>Cena:</p>
                        <input v-model="masaza.usl_cena" type="number"/>
                    </div>
                    <div class="edit-section">
                        <p>Vreme trajanja u minutima:</p>
                        <input v-model="masaza.usl_vremetrajanja" type="number"/>
                    </div>
                    <button class="sacuvaj-promene" @click="sacuvajPromene(masaza)">Sacuvaj promene</button>
                    <div class="bttn-sakrij"><button @click="sakrijUslugu(masaza.usl_id)"><Xbolji/></button></div>
                </div>


                    <div v-else-if="prikaziDijalog && brisanjeId===masaza.usl_id" class="dijalogZaBrisanje">
                        <div class="dijalogContent">
                            <span>Da li ste sigurni da hocete da obrisite </span> <span>{{masaza.usl_naziv}}</span>?
                            <button @click="potvrdiBrisanje" class="potvrdi-brisanje">Da, obrisi</button>
                            <button @click="zatvoriDijalog" class="zatvori-dijalog">Otkazi</button>
                        </div>
                    </div>


                <div v-else class="card">
                    <div class="imageContainer">
                        <img :src="masaza.usl_slika?absolutnaPutanjaSlike(masaza.usl_slika):'https://html-color.org/F3EFF0.jpg'"  alt="Slika" style="width:100%">
                    </div>
                    <div>
                        <p class="title">{{ masaza.usl_naziv }}</p>
                        <details>
                            <summary>Opis</summary>
                                <p class="opisMasaze"> {{ masaza.usl_opis }}</p>
                        </details>
                        
                        <p class="price">{{ masaza.usl_cena }} RSD</p>
                        <p>Vreme trajanja: {{ izracunajMinute2(masaza.usl_vremetrajanja) }}</p>
                        <div class="bttnContainer">
                            <button class="editBttn" @click="edit(masaza.usl_id)">Izmeni</button>
                            <button class="deleteBttn" @click="obrisi(masaza.usl_id)">Obrisi</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<style scoped>
    .nova-usluga button{
        background-color: #e4deec;
        color: whitesmoke;
        box-shadow: rgba(0, 0, 0, 0.17) 0px -23px 25px 0px inset, rgba(0, 0, 0, 0.15) 0px -36px 10px 0px inset, rgba(0, 0, 0, 0.1) 0px -79px 10px 0px inset, rgba(0, 0, 0, 0.06) 0px 0px 1px, rgba(0, 0, 0, 0.09) 0px 0px 2px, rgba(0, 0, 0, 0.09) 0px 0px 4px, rgba(0, 0, 0, 0.09) 0px 3px 3px, rgba(0, 0, 0, 0.09) 0px 8px 8px;
    }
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
    .card button{
        color:white;   
    }
    .cardEdit button{
        background-color: #e4deec;
        color: whitesmoke;
        box-shadow: rgba(0, 0, 0, 0.17) 0px -23px 25px 0px inset, rgba(0, 0, 0, 0.15) 0px -36px 10px 0px inset, rgba(0, 0, 0, 0.1) 0px -79px 10px 0px inset, rgba(0, 0, 0, 0.06) 0px 0px 1px, rgba(0, 0, 0, 0.09) 0px 0px 2px, rgba(0, 0, 0, 0.09) 0px 0px 4px, rgba(0, 0, 0, 0.09) 0px 3px 3px, rgba(0, 0, 0, 0.09) 0px 8px 8px;
    }
    button{
        cursor: pointer;
   }
    .card button.deleteBttn{
        background-color: red;
        border:1px solid black;
        color:white;
        box-shadow: none;
    }
    .bttn-cont button{
        box-shadow: rgba(50, 50, 93, 0.25) 0px 30px 60px -12px inset, rgba(0, 0, 0, 0.3) 0px 18px 36px -18px inset;
    }
    .bttn-cont{
        margin: 13px;
    }
    .nova-usluga{
        margin-bottom: 40px;
        padding-bottom: 10px;
        border-bottom: 3px solid black;
    }
    .slika-padding{
        padding: 25px 0 0 0;
    }
    .sacuvaj-promene{
        background-color:none;
        border: none;
        color: black;
        padding: 2px 10px;
        border-radius: 12px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        margin: 0 0 0 20px;
        cursor: pointer;
    }
    .edit-section{
        display: flex;
        align-items: center;
        margin-bottom: 10px;
    }
    .edit-section p{
        font-weight: bold;
        margin-right: 10px;
    }
    .edit-section input{
        flex:1;
    }
    .searchInput{
        padding: 4px 0 4px 20px;
    }
    .card .deleteBttn{
        width: 50%;
    }
    .card .editBttn{
        width: 50%;
        background-color: #f0f0ff;
        color: black;
        font-size: 14px;
    }
    .card .bttnContainer button.editBttn, .card .bttnContainer button.deleteBttn{
        padding: 2px 40px;
        border-radius: 25px;
    }
    .opisMasaze{
        margin: 10px 0;
        color: grey;
    }
    .porukaZaMenjanje{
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
        background-color: #9146ff;
        border: none;
        color: white;
        padding: 10px 5px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        margin: 4px 2px;
        cursor: pointer;
    }
    .imageContainer{
        flex-shrink: 0;
        width: 150px;
        margin-right: 20px;
    }
    
    .cardEdit {
        display: flex;
        flex-direction: column;
        padding: 10px;
        background-color: rgb(241, 241, 241,0.15);
        border-radius: 5px;
        margin: 2px 0;
        width: 100%;
        flex-wrap: wrap;
        position: relative;
    }
    .card div{
        text-align: left;
    }
    .card{
        display: flex;
        flex-direction: row;
        text-align: center;
        padding: 10px;
        background-color: rgb(241, 241, 241,0.15);
        border-radius: 5px;
        margin: 2px 0;
        width: 100%;
        flex-wrap: wrap;
        position: relative;
    }
    .bttn-sakrij{
        position: absolute;
        right: 0;
        top: 0;
        z-index: 1000;
    }
    .bttn-sakrij button{
        background-color:none;
        border: none;
        color: black;
        padding: 4px 12px;
        border-radius: 12px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        margin: 0 0 0 20px;
        cursor: pointer;
    }
    .price {
        color: black;
        font-size: 20px;
    }
    .allert{
        text-align: center;
        font-weight: 700;
    }
    .title {
        font-size: 16px;
        font-weight: bold;
    }

    .card button:hover {
        opacity: 0.7;
        cursor: pointer;
    }
    .cards{
        display: flex;
        flex-direction: column;
    }
    @media (max-width:500px){
        .title{
            font-size: 14px;
        }
        .price{
            font-size: 14px;
        }
        .prikaziKorpu button{
        width: 30%;
        padding: 2%;
        border-radius: 12px;
        height: 50px;
    }

    }
    @media (min-width:1024px){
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
        .prikaziKorpu button, .prikaziKorpu select{
            width: 40%;
            padding: 3px;
            height: 50px;
        }
        .prikaziKorpu{
            display: flex;
            flex-direction: column;
        }
        .prikaziKorpu input{
            height: 40px;
        }
        .cardEdit button {
            margin: 0;
        }
    }
    
</style>