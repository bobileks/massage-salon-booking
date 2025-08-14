<script setup>
  import { ref,computed, onMounted,reactive } from 'vue';
  import { watch } from 'vue';
  import axios from 'axios';
  import Flatpickr from 'vue-flatpickr-component';
  import 'flatpickr/dist/flatpickr.css';
  import { useRouter } from 'vue-router';
  import x from '@/components/icons/x.vue';
  
  const router=useRouter();
  const error=ref("");
  const selectedDate = ref(null);
  const today=new Date();
  const selectedTime=ref(null);
  let korpa=reactive(JSON.parse(sessionStorage.getItem("korpa")) || []);
  const usr=ref(null);
  let terapeut=ref(null);

  let admini=reactive([]);

  const flatpickrConfig = {
    minDate:today,
    dateFormat: 'Y-m-d'
  };
  const flatpickrConfigTime={
    enableTime: true,
    noCalendar: true,
    dateFormat: "H:i",
    time_24hr: true
  };
  function izracunajMinute(minuta){
        let sati=Math.floor(minuta/60);
        let minuti=minuta%60;
        return `${sati}h ${minuti}m`;
  }
  function idiNaMasaze(){
    router.push("/service/masaze");
  }
  function idiNaVaseRezervacije(){
    router.push("/masaze");
  }
  
  onMounted(()=>{
    let user=localStorage.getItem("currentUser");
      if(user === null){
          return;
      }
      user=JSON.parse(user);
      usr.value=user.usr_id;
  });
  korpa.forEach(masaza => {
    if (!masaza.kolicina) {
      masaza.kolicina = 1;
    }
  });

  const ukupnaCena = computed(() => {
    return korpa.reduce((sum, masaza) => sum + parseFloat(masaza.usl_cena) || 0, 0);
  });
  const brUsluga=computed(()=>{
    let ukupno=korpa.reduce((sum,masaza)=>sum+(masaza.kolicina) || 0, 0);
    if(ukupno ===1){
      return `${ukupno} uslugu`;
    }
    else{
      return `${ukupno} usluge`
    }
  })

  const ukupnoVremeTrajanja = computed(() => {
    let totalDuration = korpa.reduce((sum, masaza) => sum + (masaza.usl_vremetrajanja), 0);
    return izracunajMinute(totalDuration);
  });
  
  let adminDropDown=ref(false);

  function izaberiTerapeuta(){
    if(!adminDropDown.value){
      axios.get("http://localhost:3000/admini")
                .then((res)=>{
                if(res.data.result==="err"){
                    console.error("greska",res.data.message);
                    error.value=res.data.message;
                    return;
                }
                admini.splice(0, admini.length);
                admini.push(... res.data.data);
            }).catch((err)=>{
              error.value="greska pri ucitavanju terapeuta";
            })
    }
      adminDropDown.value=!adminDropDown.value;      
  }
  function ponisti(masaza){
    const index = korpa.findIndex(item => item.usl_id === masaza.usl_id);

    if (index !== -1) {
      if(korpa[index].kolicina>1){
        korpa[index].kolicina--;
      }
      else{
        korpa.splice(index, 1);
      }
    }
    sessionStorage.setItem('korpa', JSON.stringify(korpa));
  }

  function formatirajVreme(date, dodajSate) {
    const sati = new Date(date.getTime() + dodajSate *60*60*1000);
    
    const isoString = sati.toISOString().replace('Z', '');
    return isoString.substring(0,19).replace('T', ' ');
  }
  const satiZaDodavanje=2;
                                                                    //REZERVISI

  let rezervacijaUspesna=ref(false);
  let vremePrveRezervacije=ref(null);
  let vremeDoTermina=ref("");

  
  function rezervisi(){
    if (!selectedDate.value) {
      error.value="Morate izabrati tacan datum";
      return;
    }
    if(!selectedTime.value){
      error.value="Morate izabrati tacno vreme";
      return;
    }
    if (selectedDate.value && selectedTime.value){
      error.value="";
    }
    if(!terapeut.value){
      error.value="Morate izabrati terapeuta!";
      return;
    }

    const startDateTime = new Date(`${selectedDate.value} ${selectedTime.value}`)
    let totalDuration = korpa.reduce((sum, masaza) => sum + masaza.usl_vremetrajanja, 0);
    const endDateTime = new Date(startDateTime.getTime() + totalDuration * 60000);

    const formattedStartTime=formatirajVreme(startDateTime,satiZaDodavanje);
    const formattedEndTime=formatirajVreme(endDateTime,satiZaDodavanje);


  axios.post("http://localhost:3000/appointment",{
    formattedStartTime,
    formattedEndTime,
    korpa,
    usr:usr.value,
    terapeut:terapeut.value
  }).then((res)=>{
    if(res.data.result==="err"){
      prikaziDijalog.value=false;
      error.value=res.data.message;
      return;
    }
      prikaziDijalog.value=false;
      sessionStorage.removeItem("korpa");
      korpa.length=0;
      grupisaneUsluge.length=0;

      rezervacijaUspesna.value=true;
      vremePrveRezervacije.value=new Date(formattedStartTime);
      setInterval(azurirajOdbrojavanje,60000);
    })
  }
      
    
    const absolutnaPutanjaSlike = (relativnaPutanja) => {
        return `http://localhost:3000/${relativnaPutanja}`;
    };
    const grupisaneUsluge = computed(() => {
        const grupisane = {};
        korpa.forEach(masaza => {
          if (grupisane[masaza.usl_id]) {
            grupisane[masaza.usl_id].kolicina += 1;
          } else {
            grupisane[masaza.usl_id] = { ...masaza, kolicina: 1 };
          }
        });
        return Object.values(grupisane);
    });
    const prikaziDijalog=ref(false);
    function bttnPrikaziDijalog(){
      if (!selectedDate.value) {
        error.value="Morate izabrati tacan datum";
        return;
      }
      if(!selectedTime.value){
        error.value="Morate izabrati tacno vreme";
        return;
      }
      if (selectedDate.value && selectedTime.value){
        error.value="";
      }
      if(!terapeut.value){
        error.value="Morate izabrati terapeuta!";
        return;
      }
        prikaziDijalog.value=true;
    }

    function zatvoriDijalog(){
      prikaziDijalog.value=false;
    }
    
</script>

<template>
  <div> 
  <h2>Zakazivanje masaže</h2>
    <div v-if="grupisaneUsluge.length > 0">

      <div v-for="masaza in grupisaneUsluge" :key="masaza.usl_id" class="d">
        <img :src="masaza.usl_slika?absolutnaPutanjaSlike(masaza.usl_slika):'https://html-color.org/F3EFF0.jpg'"  alt="Slika" style="width:100%">
        <h4>{{ masaza.usl_naziv }} ({{ masaza.kolicina }}kom)<button @click="ponisti(masaza)"><x/></button></h4>
        <p>Trajanje {{ izracunajMinute(masaza.usl_vremetrajanja) }} </p>
        <p>Cena {{ masaza.usl_cena }} RSD</p>
        
        <div v-if="prikaziDijalog" class="dijalogZaBrisanje">
            <div class="dijalogContent">
                <span>Da li ste sigurni da hocete da rezervisete <span class="dodajBold">{{brUsluga}}</span> <br>sa ukupnom cenom od <span class="dodajBold">{{ ukupnaCena }} RSD</span><br>
                  dana <span class="dodajBold">{{ selectedDate }}</span> u <span class="dodajBold">{{ selectedTime }} casova</span> <br>
                  sa trajanjem od <span class="dodajBold">{{ukupnoVremeTrajanja}}</span>?
                </span>
                  <button @click="rezervisi" class="potvrdi-brisanje">Da, rezervisi</button>
                  <button @click="zatvoriDijalog" class="zatvori-dijalog">Otkazi</button>
                
            </div>
        </div>
      </div>
        <div class="ukupno">Ukupno:  &nbsp; &nbsp;{{ ukupnaCena }} RSD sa trajanjem od {{ ukupnoVremeTrajanja }}</div>
      <div class="dtmContainer">
      <flatpickr class="datum" placeholder="izaberite datum" v-model="selectedDate" :config="flatpickrConfig"></flatpickr>
      <flatpickr class="vreme" placeholder="izaberite vreme" v-model="selectedTime" :config="flatpickrConfigTime"></flatpickr>
      </div>
      <span class="err">
        {{ error }}
      </span>
      <div class="innerContainer">
              <span class="div-terapeut">
                <button class="bttn-terapeut" @click="izaberiTerapeuta">Izaberite terapeuta</button>
              </span>
                
                <button class="bttn-rezervisi" @click="bttnPrikaziDijalog">Dalje</button>
            
              
                <div v-if="admini.length>0 && adminDropDown">
                    <select class="select-klasa" v-model="terapeut">
                      <option value="" disabled>Izaberite terapeuta</option>
                      <option v-for="admin in admini" :key="admin.usr_id" :value="admin.usr_id">
                        {{ admin.usr_ime }}
                      </option>
                    </select>
               </div>
      </div>
    </div>

    <div v-else-if="rezervacijaUspesna">
      <p>Rezervacija je uspesno kreirana. Mozete videti vase rezervacije  <button @click="idiNaVaseRezervacije">Ovde</button></p>
      <div class="vremeDoTermina">{{ vremeDoTermina }}</div>
    </div>

    <div v-else>
      <p>Nema izabranih masaza, kliknite <button class="bttn-idiNaMasaze" @click="idiNaMasaze">OVDE</button> i izaberite</p>
      <p>ili kliknite <button class="bttn-idiNaMasaze" @click="idiNaVaseRezervacije">OVDE</button> da vidite da li ste uspesno rezervisali vasu uslugu</p>
    </div>
  </div>

</template>

<style scoped>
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
    width: 85%;
    height: 20%;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    text-align: center;
    display: flex;
    flex-direction: column;
    justify-content: center;
    
}
.dijalogContent span {
    font-size: 17px;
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
    margin: 10 10px;
    transition: background-color 0.3s;
    
}
.dijalogContent button.potvrdi-brisanje{
    background-color: red;
    border: 1px solid black;
    color:white;
    box-shadow: none;
    margin-bottom: 10px;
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
.dijalogContent button.zatvori-dijalog:hover{
    background-color: rgba(192, 192, 192, 0.14);
}
.dodajBold{
  font-weight: bold;
}
.d{
  width: 45%;
    height: 300px;
    margin-bottom: 5px;
    font-weight: 500;
    font-size: 17px;
    padding: 15px 0;
}
.d img{
  width: 100%;
  height: 70%; 
  object-fit: cover;
}
.d svg, .d button{
  background-color: white;
  outline: none;
  border: none;
  cursor: pointer;
}
.d svg{
  position: relative;
  top: 5px;
}
.ukupno{
  font-weight: 700;
  font-size: 16px;
  margin-top: 20px;
  margin-left: 6px;
  border-top: 1px solid black;
}
.div-terapeut{
  margin-right: 90px;
}
.err{
  color:red;
}
.d svg{
  color:red;
}
.d button{
  padding: 2px;
  font-size: medium;
}
.bttn-idiNaMasaze{
  background-color: #5C5CFF;
  border: none;
  color: white;
  padding: 5px 10px;
  text-align: center;
  text-decoration: none;
  display: inline-block;
  font-size: 16px;
  margin: 4px 2px;
  cursor: pointer;
}
.innerContainer button{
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
.innerContainer button:hover {
    color: black;
    opacity: 0.8;
    box-shadow: rgba(0, 0, 0, 0.25) 0 8px 15px;
    transform: translateY(-2px);
}

.innerContainer button:active {
    box-shadow: none;
    transform: translateY(0);
}

.bttn-container{
  display: flex;
  justify-content: space-between;
}
.innerContainer{
  margin-top: 40px;
}

.dtmContainer{
  display: flex;
  margin-bottom: 20px;
}
  .datum{
    padding: 12px 5px;
  }
  .vreme{
    padding: 12px 5px;
  }
  
  .bttn-terapeut{
    padding: 1%;
  }
  input[type="radio"] {
    margin-right: 5px;
  }
  label{
    cursor: pointer;
    display: inline-block;
    margin-bottom: 5px;
  }
  .bttn-rezervisi{
    padding: 9px;
  }
  @media (max-width:350px){
    .dtmContainer{
      display: flex;
      flex-direction: column;
    }
    .ukupno{
      margin-left: 0;
      margin-top: 10px;
    }
    .d{
  width: 70%;
    height: 300px;
    margin-bottom: 5px;
    font-weight: 500;
}
  }
  @media (min-width:1000px){
    .d{
      width: 35%;
        height: 300px;
        margin-bottom: 5px;
        font-weight: 500;
    }
  }
</style>
  