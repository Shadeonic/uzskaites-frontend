<script setup>
  import { useRoute, useRouter } from 'vue-router';
  import { ref, onMounted } from 'vue';

  const router = useRouter();
  const route = useRoute();
  const id = route.params.id; // id no url, piem., .../board/5 -> 5

  const title = ref('');
  const description = ref('');
  const clientName = ref('');
  const status = ref('');
  const formError = ref('');
  const formSuccess = ref('');

  const comments = ref([]);
  const newComment = ref('');

  const commentsError = ref('');
  const commentsSuccess = ref('');

  const history = ref([]);
  const historyError = ref('');
  
  async function loadTicket() {
    formError.value = '';
    formSuccess.value = '';

    try{
      const token = localStorage.getItem('token');
      const response = await fetch('/api/board/' + id, {
        headers: {
          Authorization: 'Bearer ' + token,
          Accept: 'application/json',
        },
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }

      if (response.status === 404) {
        router.push('/board');
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        formError.value = data.message;
        return;
      }

      title.value = data.title;
      description.value = data.description;
      clientName.value = data.client_name;
      status.value = data.status;
    }catch (e){
      formError.value = 'Serveris neatbild';
    }
  }

  async function patchTicket() {
    const token = localStorage.getItem('token');
    formError.value = '';
    formSuccess.value = '';

    try{
      const response = await fetch('/api/board/' + id, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
          Accept: 'application/json',
        },
        body: JSON.stringify({
          title: title.value,
          description: description.value,
          client_name: clientName.value,
          status: status.value,
        }),
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        formError.value = data.message;
        return;
      }

      formSuccess.value = "Veiksmīgi saglabāts!"
      loadHistory();
    }catch (e){
      formError.value = 'Serveris neatbild';
    }
  }

  async function loadComments() {
    const token = localStorage.getItem('token');

    try{
      const response = await fetch('/api/board/' + id + '/comments', {
        headers: {
          Authorization: 'Bearer ' + token,
          Accept: 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
         commentsError.value = data.message;
         return;
      }

      comments.value = data;
    }catch(e) {
      commentsError.value = 'Serveris neatbild';
    }
  }

  async function addComment(){
    const token = localStorage.getItem('token');
    commentsError.value = '';
    commentsSuccess.value = '';
    try{
      const response = await fetch('/api/board/' + id + '/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
          Accept: 'application/json',
        },
        body: JSON.stringify({
          text: newComment.value
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        commentsError.value = data.message;
        return;
      }

      comments.value.push(data);
      newComment.value = '';
      commentsSuccess.value = 'Veiksmīgi pievienots komentārs!';
    }catch(e){
      commentsError.value = 'Serveris neatbild';
    }
  }

  async function loadHistory() {
    const token = localStorage.getItem('token');
    historyError.value = '';

    try{
      const response = await fetch('/api/board/' + id + '/history', {
        headers: {
          Authorization: 'Bearer ' + token,
          Accept: 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        historyError.value = data.message;
        return;
      }

      history.value = data;
    } catch (e){
      historyError.value = 'Serveris neatbild';
    }
  }

  onMounted(loadTicket);
  onMounted(loadComments);
  onMounted(loadHistory);
</script>

<template>
  <div class="min-h-screen bg-yellow-100 px-4 pb-8">

    <!-- Header: title + back button -->
    <header class="flex items-center justify-between max-w-5xl mx-auto pt-8 pb-6">
      <h1 class="text-3xl font-bold text-orange-500">Pieteikums #{{ id }}</h1>
      <button type="button" @click="router.push('/board')" class="rounded-2xl border-2 border-black px-4 py-2 font-bold hover:bg-yellow-300">Atpakaļ</button>
    </header>

    <!-- Edit form -->
    <form @submit.prevent="patchTicket" class="max-w-5xl mx-auto flex flex-col gap-4 p-6 bg-orange-300 rounded-2xl border-2 border-black">

      <h2 class="text-2xl font-bold border-b-2 border-black pb-2">Rediģēt</h2>

      <p v-if="formError" class="border-l-4 border-red-700 pl-2 text-red-700 font-bold">{{ formError }}</p>
      <p v-if="formSuccess" class="border-l-4 border-green-700 pl-2 text-green-800 font-bold">{{ formSuccess }}</p>

      <label class="flex flex-col gap-1 font-bold"> 
        Nosaukums
        <input type="text" v-model="title" class="px-4 py-3 rounded-lg bg-white border-2 border-black font-normal focus:outline-none focus:ring-2 focus:ring-red-500">
      </label>

      <label class="flex flex-col gap-1 font-bold">
        Apraksts
        <textarea v-model="description" rows="4" class="px-4 py-3 rounded-lg bg-white border-2 border-black font-normal focus:outline-none focus:ring-2 focus:ring-red-500"></textarea>
      </label>

      <!-- client + status side by side on wider screens -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label class="flex flex-col gap-1 font-bold">
          Klienta vārds
          <input type="text" v-model="clientName" class="px-4 py-3 rounded-lg bg-white border-2 border-black font-normal focus:outline-none focus:ring-2 focus:ring-red-500">
        </label>

        <label class="flex flex-col gap-1 font-bold">
          Statuss
          <select v-model="status" class="px-4 py-3 rounded-lg bg-white border-2 border-black font-normal focus:outline-none focus:ring-2 focus:ring-red-500">
            <option value="new">Jauns</option>
            <option value="in_progress">Procesā</option>
            <option value="done">Pabeigts</option>
          </select>
        </label>
      </div>

      <div class="flex justify-end gap-4">
        <button type="button" @click="router.push('/board')" class="rounded-lg border-2 border-black px-6 py-3 bg-accent text-amber-50 font-bold hover:bg-red-800">Atcelt</button>
        <button type="submit" class="rounded-lg border-2 border-black px-6 py-3 bg-green-700 text-amber-50 font-bold hover:bg-green-800">Saglabāt</button>
      </div>
    </form>

    <!-- Comments + history: side by side on large screens, stacked on small -->
    <div class="max-w-5xl mx-auto mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">

      <!-- Comments -->
      <section class="flex flex-col gap-4 p-6 bg-orange-300 rounded-2xl border-2 border-black">
        <h2 class="text-2xl font-bold border-b-2 border-black pb-2">Komentāri</h2>

        <form @submit.prevent="addComment" class="flex flex-col gap-3">
          <p v-if="commentsError" class="border-l-4 border-red-700 pl-2 text-red-700 font-bold">{{ commentsError }}</p>
          <p v-if="commentsSuccess" class="border-l-4 border-green-700 pl-2 text-green-800 font-bold">{{ commentsSuccess }}</p>

          <label class="flex flex-col gap-1 font-bold">
            Jauns komentārs
            <textarea v-model="newComment" rows="3" class="px-4 py-3 rounded-lg bg-white border-2 border-black font-normal focus:outline-none focus:ring-2 focus:ring-red-500"></textarea>
          </label>

          <button type="submit" class="self-end rounded-lg border-2 border-black px-6 py-3 bg-green-700 text-amber-50 font-bold hover:bg-green-800">Publicēt</button>
        </form>

        <p v-if="comments.length === 0" class="text-black/60">Vēl nav komentāru.</p>
        <div v-for="c in comments" :key="c.id" class="bg-yellow-100 rounded-lg border-2 border-black px-4 py-3">{{ c.text }}</div>
      </section>

      <!-- History -->
      <section class="flex flex-col gap-4 p-6 bg-orange-300 rounded-2xl border-2 border-black">
        <h2 class="text-2xl font-bold border-b-2 border-black pb-2">Vēsture</h2>

        <p v-if="historyError" class="border-l-4 border-red-700 pl-2 text-red-700 font-bold">{{ historyError }}</p>
        <p v-if="history.length === 0" class="text-black/60">Izmaiņu vēl nav.</p>

        <div v-for="h in history" :key="h.id" class="bg-yellow-100 rounded-lg border-2 border-black px-4 py-3">
          <span class="font-bold">{{ h.field }}:</span>
          <span class="line-through text-black/60">{{ h.old_value }}</span>
          ->
          <span class="font-bold">{{ h.new_value }}</span>
        </div>
      </section>
    </div>
  </div>
</template>