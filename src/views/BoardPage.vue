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

<template >
  <h1 class="flex justify-self-center text-3xl font-bold mx-auto my-0 pt-8 text-orange-500">Uzskaites sistēma</h1>
  <div class="flex justify-self-end p-8 gap-8">
    <button @click="showForm = true" class="rounded-2xl border-black border-2 px-4 py-2 bg-green-700 font-bold text-amber-50 hover:bg-green-800">Pievienot</button>
    <button @click="logout" class="rounded-2xl border-black border-2 px-3 py-2 bg-accent text-amber-50 font-bold hover:bg-red-800">Logout</button>
  </div>

    <div v-if="showForm" class='w-fit mx-auto my-4 flex flex-col gap-2'>
        <p v-if="formError" class="border-l-4 border-red-700 pl-2 text-red-700 font-bold">{{ formError }}</p>
        <form @submit.prevent="createTicket" class="flex flex-wrap items-center gap-4">
            <!-- inputs with v-model="title" etc. -->
            <input type="text" v-model="title" placeholder="Title" class="py-4 px-4 rounded-lg border-black border-2 bg-(--color-orange-300) focus:outline-none focus:ring-2 focus:ring-red-500">
            <input type="text" v-model="description" placeholder="Raksti..." class="py-4 text-left px-4 rounded-lg border-black border-2 bg-(--color-orange-300) focus:outline-none focus:ring-2 focus:ring-red-500">
            <input type="text" v-model="clientName" placeholder="Klienta vārds" class="py-4 px-4 rounded-lg border-black border-2 bg-(--color-orange-300) focus:outline-none focus:ring-2 focus:ring-red-500">
            <button type="submit" class="border-black border-2 px-8 py-4 rounded-lg bg-green-700 font-bold text-amber-50 hover:bg-green-800">Saglabāt</button>
            <button type="button" @click="showForm = false" class="border-black border-2 px-7 py-4 rounded-lg bg-accent text-amber-50 font-bold hover:bg-red-800">Atcelt</button>
        </form>
    </div>

  <p v-if="error" class="max-w-5xl mx-auto mb-4 border-l-4 border-red-700 pl-2 text-red-700 font-bold">{{ error }}</p>
  <div class='grid mx-auto my-0 grid-cols-3 max-w-5xl bg-(--color-orange-300) min-h-72 rounded-2xl border-black border-2 divide-x-2 divide-black mb-8'>
    <div>
        <h2 class="font-bold pb-4 text-2xl text-center border-b-2 border-black">New</h2>
        <div v-for="t in tickets.filter(t => t.status === 'new')" :key="t.id" class="block text-center py-1 hover:bg-orange-500 last:rounded-bl-2xl"> <!-- :key it value mevis teksts piem 5-->
            <RouterLink :to="'/ticket/' + t.id"> <!-- Piešķir peronālu adresi uz savu id, lai var uzspiest un pāriet-->
                {{ t.title }}
            </RouterLink>
        </div>
    </div>
    <div>
        <h2 class="font-bold pb-4 text-2xl text-center border-b-2 border-black">In progress</h2>
        <div v-for="t in tickets.filter(t => t.status === 'in_progress')" :key="t.id" class="block text-center py-1 hover:bg-orange-500">
            <RouterLink :to="'/ticket/' + t.id">
                {{ t.title }}
            </RouterLink>
        </div>
    </div>
    <div>
        <h2 class="font-bold pb-4 text-2xl text-center border-b-2 border-black">Done</h2>
        <div v-for="t in tickets.filter(t => t.status === 'done')" :key="t.id" class="block text-center py-1 hover:bg-orange-500 last:rounded-br-2xl">
            <RouterLink :to="'/ticket/' + t.id">
                {{ t.title }}
            </RouterLink>
        </div>
    </div>
  </div>
</template>