<script setup>
    import { ref } from 'vue';
    import { useRouter } from 'vue-router';

    const password = ref('');
    const email = ref('');
    const error = ref('');
    const router = useRouter();

    async function login() {
        try{
            error.value = '';
            const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept' : 'application/json',
            },
            body: JSON.stringify({
                email: email.value,
                password: password.value
            }),
            });

            const data = await response.json();

            if (!response.ok){
                error.value = data.message;
                return;
            }

            localStorage.setItem('token', data.token); // sagalaba tokenu, kad ielogojas
            router.push('/board'); // uz /board galveno paneli
        } catch (e){
            error.value = 'Serveris neatbild';
        }
    }
</script>

<template>
    <div class="min-h-screen bg-yellow-100 pt-16 px-4">
        <h1 class="text-3xl font-bold text-center text-orange-500 mb-6">Login</h1>
        
        <form @submit.prevent="login" class="w-full max-w-sm mx-auto flex flex-col gap-4 p-6 bg-orange-300 rounded-2xl border-2 border-black"> <!-- izsauc login funkciju -->
            <p v-if="error" class="border-l-4 border-red-700 pl-2 text-red-700 font-bold">{{ error }}</p>
            <input placeholder="example@email.com" type="email" v-model="email" class="w-full px-4 py-3 rounded-lg bg-white border-2 border-black focus:outline-none focus:ring-2 focus:ring-red-500">
            <input placeholder="Password" type="password" v-model="password" class="w-full px-4 py-3 rounded-lg bg-white border-2 border-black focus:outline-none focus:ring-2 focus:ring-red-500">

            <button class="w-full py-3 rounded-lg border-2 border-black bg-green-700 text-amber-50 font-bold hover:bg-green-800">Pieteikties</button>
        </form>

        <div class="max-w-sm mx-auto mt-4 text-sm text-center text-black/60">
            <p>Email: test@example.com · Password: password</p>
        </div>
    </div>
</template>