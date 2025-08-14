<script setup>
    import { onMounted,reactive,ref } from 'vue';
    import axios from 'axios';

    const trenutneRezervacije=ref([]);
    const najblizaRezervacija = ref(null);
    const preostaloVreme = ref("");

    function vratiRezervacije(usr_id){
        axios.get("http://localhost:3000/rezervacije",{
            params:{
                usr_id:usr_id
            }
        }).then((res)=>{
            if(res.data.result==="err"){
                console.error("greska",res.data.message);
            }
            trenutneRezervacije.value=res.data.data;
            najblizaRezervacija.value = trenutneRezervacije.value[0] || null;
            pokreniOdbrojavanje();
        })
    }

    function izracunajPreostaloVreme() {
    if (!najblizaRezervacija.value) return;

    const sada = new Date();
    const vremeRezervacije = new Date(najblizaRezervacija.value.pocinje);
    const razlika = vremeRezervacije - sada;

    if (razlika <= 0) {
        preostaloVreme.value = "Rezervacija je prosla";
        najblizaRezervacija.value = trenutneRezervacije.value.find(rezervacija => new Date(rezervacija.pocinje) > sada) || null;
    } else {
        const dani= Math.floor(razlika / (1000 * 60 * 60 * 24));
        const sati= Math.floor((razlika % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minuti= Math.floor((razlika % (1000 * 60 * 60)) / (1000 * 60));
        const sekunde= Math.floor((razlika % (1000 * 60)) / 1000);

        const daniTekst=dani === 1? "dan" : "dana";
        preostaloVreme.value = `${dani} ${daniTekst} ${sati}h ${minuti}m ${sekunde}s`;
    }
    
}
    function pokreniOdbrojavanje() {
        izracunajPreostaloVreme();
        setInterval(izracunajPreostaloVreme, 1000);
    }


    onMounted(()=>{
        let user=localStorage.getItem("currentUser");
        if(user === null){
            return;
        }
        user=JSON.parse(user);
        vratiRezervacije(user.usr_id);
    })
    function pretvoriULokalnoVreme(datum){
        let date=new Date(datum);
        return date.toLocaleString('sr-RS', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit', 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
    }

</script>

<template>
    <div v-if="trenutneRezervacije.length>0">
        <h1>Moje rezervacije</h1>
        <div v-if="najblizaRezervacija">
            <h2>Najbliza rezervacija pocinje za:</h2>
            <p class="preostalo-vreme">{{ preostaloVreme }}</p>
        </div>
        <table>
            <thead>
                <tr>
                    <th>Prva usluga pocinje</th>
                    <th>Broj Usluga</th>
                    <th>Cena</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="rezervacija in trenutneRezervacije" :key="rezervacija.rez_id">
                    <td>{{ pretvoriULokalnoVreme(rezervacija.pocinje) }}</td>
                    <td>{{ rezervacija.broj_usluga }}</td>
                    <td>{{ rezervacija.ukupna_cena }}</td>
                </tr>
            </tbody>
        </table>
    </div>
    <div v-else>Nema predstojecih termina</div>
</template>

<style scoped>
    .preostalo-vreme{
        font-weight: 700;
        font-size: 25px;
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
  thead:nth-child(1) {background-color:#f0f0ff;}
  

  @media (max-width: 370px) {
    table th, table td {
      padding: 5px 3px;
    }
  
    }
</style>