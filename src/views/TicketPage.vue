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
  <h1 class="text-2xl font-bold p-8">Ticket</h1>

  <form @submit.prevent="patchTicket">
      <!-- inputs with v-model="title" etc. -->
      <p v-if="formError">{{ formError }}</p>
      <p v-if="formSuccess">{{ formSuccess }}</p>
      <input type="text" v-model="title" placeholder="Title">
      <input type="text" v-model="description" placeholder="Raksti...">
      <input type="text" v-model="clientName" placeholder="Klienta vārds">
      <select v-model="status">
        <option value="new">Jauns</option>
        <option value="in_progress">Procesā</option>
        <option value="done">Pabeigts</option>
      </select>
      <button type="submit">Saglabāt</button>
      <button type="button" @click="router.push('/board')">Atcelt</button>
  </form>

  <h2>Komentāri</h2>

  <p v-if="commentsSuccess">{{ commentsSuccess }}</p>
  <form @submit.prevent="addComment">
    <p v-if="commentsError">{{ commentsError }}</p>
    <textarea v-model="newComment"></textarea>
    <button type="submit">Publicēt</button>
  </form>

  <div v-for="c in comments" :key="c.id">{{ c.text }}</div>

  <h2>Vēsture</h2>
  <p v-if="historyError">{{ historyError }}</p>
  <div v-for="h in history" :key="h.id">
    {{ h.field }}: {{ h.old_value }} -> {{ h.new_value }}
  </div>
</template>