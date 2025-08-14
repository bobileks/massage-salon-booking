import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '@/views/LoginView.vue'
import RezervacijeView from '@/views/RezervacijeView.vue'
import NavMassagesView from '@/views/NavMassagesView.vue'
import ZakazivanjaView from '@/views/ZakazivanjaView.vue'
import RegistracijaView from '@/views/RegistracijaView.vue'
import MasazeZaRezervacijeView from '@/views/MasazeZaRezervacijeView.vue'
import AdminMasazeView from '@/views/AdminMasazeView.vue'
import AdminRezervacijeview from '@/views/AdminRezervacijeview.vue'
import AdminUsersView from '@/views/AdminUsersView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/registracija',
      name: 'registracija',
      component: RegistracijaView
    },
    {
      path:"/login",
      name:"login",
      component:LoginView
    },
    {
      path:"/masaze",
      name:"masaze",
      component:RezervacijeView
    },
    {
      path:"/services/masaze",
      name:"services/masaze",
      component:NavMassagesView
    },
    {
      path:"/zakazivanja",
      name:"zakazivanja",
      component:ZakazivanjaView
    },
    {
      path:"/service/masaze",
      name:"service/masaze",
      component:MasazeZaRezervacijeView
    },
    {
      path:"/admin/masaze",
      name:"admin/masaze",
      component:AdminMasazeView
    },
    {
      path:"/admin/rezervacije",
      name:"admin/rezervacije",
      component:AdminRezervacijeview
    },
    {
      path:"/admin/users",
      name:"admin/users",
      component:AdminUsersView
    }
  ]
})


export default router
