<script setup>
    import { useRouter } from 'vue-router';
    import { ref, onMounted } from 'vue';

    const router = useRouter();
    const tickets = ref([]);
    const error = ref('');
    const showForm = ref(false);
    const title = ref('');
    const description = ref('');
    const clientName = ref('');
    const formError = ref('');

    async function logout(){
        const token = localStorage.getItem('token');

        try {
            await fetch('/api/logout', {
               method: 'POST',
               headers: {
                Authorization: 'Bearer ' + token,
                Accept: 'application/json',
               }, 
            });
        } catch (e) {
            // serveris neatbild. bet finally tapat izpildisies...
        } finally {
            localStorage.removeItem("token");
            router.push('/login');
        }
    }

    onMounted(async () => { // kad atveras, tad ielade
        try{
            const token = localStorage.getItem('token');
            const response = await fetch('/api/board', {
                headers: {
                    Authorization: 'Bearer ' + token,
                    Accept: 'application/json',
                },
            });

            if (response.status === 401) {
                localStorage.removeItem('token')
                router.push('/login');
                return;
            }
            const data = await response.json();

            if (!response.ok) {
                error.value = data.message;
                return;
            }

            tickets.value = data;

        }catch (e){
            error.value = 'Serveris neatbild';
        }
    });

    async function createTicket(){
        const token = localStorage.getItem('token');
        formError.value = '';
        try {
            const response = await fetch('/api/board', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: 'Bearer ' + token,
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    title: title.value,
                    description: description.value,
                    client_name: clientName.value,
                }),
            });

            const data = await response.json();

            if(!response.ok){
                formError.value = data.message;
                return;
            }

            tickets.value.push(data);
            showForm.value = false;
            title.value = '';
            description.value = '';
            clientName.value = '';
        } catch(e){
            formError.value = 'Serveris neatbild';
        }
    }
</script>

<template>
  <h1 class="text-2xl font-bold p-8">Board</h1>
  <div>
    <button @click="logout">Logout</button>
    <button @click="showForm = true">Pievienot</button>
  </div>

  <p v-if="error">{{ error }}</p>
  <div>
    <div>
        <h2>New</h2>
        <div v-for="t in tickets.filter(t => t.status === 'new')" :key="t.id"> <!-- :key it value mevis teksts piem 5-->
            <RouterLink :to="'/ticket/' + t.id"> <!-- Piešķir peronālu adresi uz savu id, lai var uzspiest un pāriet-->
                {{ t.title }}
            </RouterLink>
        </div>
    </div>
    <div>
        <h2>In progress</h2>
        <div v-for="t in tickets.filter(t => t.status === 'in_progress')" :key="t.id">
            <RouterLink :to="'/ticket/' + t.id">
                {{ t.title }}
            </RouterLink>
        </div>
    </div>
    <div>
        <h2>Done</h2>
        <div v-for="t in tickets.filter(t => t.status === 'done')" :key="t.id">
            <RouterLink :to="'/ticket/' + t.id">
                {{ t.title }}
            </RouterLink>
        </div>
    </div>
  </div>

  <div v-if="showForm">
    <form @submit.prevent="createTicket">
        <!-- inputs with v-model="title" etc. -->
        <p v-if="formError">{{ formError }}</p>
        <input type="text" v-model="title" placeholder="Title">
        <input type="text" v-model="description" placeholder="Raksti...">
        <input type="text" v-model="clientName" placeholder="Klienta vārds">
        <button type="submit">Saglabāt</button>
        <button type="button" @click="showForm = false">Atcelt</button>
  </form>
  </div>
</template>