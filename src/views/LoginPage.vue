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
    <form @submit.prevent="login"> <!-- izsauc login funkciju -->
        <h1>Login</h1>

        <p v-if="error">{{ error }}</p>
        <input placeholder="example@email.com" type="email" v-model="email">
        <input placeholder="Password" type="password" v-model="password">

        <button>Pieteikties</button>
    </form>

    <div>
        <p>Email: test@example.com</p>
        <p>Password: password</p>
    </div>
</template>