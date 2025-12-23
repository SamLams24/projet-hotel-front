<script setup lang="ts">
import { useAuthStore } from "~/stores/auth";
import { ref, reactive } from "vue";

definePageMeta({
  layout: false,
});

const authStore = useAuthStore();
const toast = useToast();

const state = reactive({
  email: "",
  password: "",
});

const isLoading = ref(false);
const errorMessage = ref<string | null>(null);
let response: any = null;

async function handleLogin() {
  isLoading.value = true;
  errorMessage.value = null;
  try {
    authStore.init();
    response = await authStore.login(state);
    console.log("Login response:", response);
    toast.add({ title: "Connexion réussie !", color: "success" });
    await navigateTo("/dashboard");
  } catch (error: any) {
    // console.error("Erreur complète Axios:", error);
    // console.error("Détails:", JSON.stringify(error, null, 2));
    if (error.response) {
      console.error("Erreur Axios (response):", error.response);
      console.error("Status:", error.response.status);
      console.error("Data:", error.response.data);
      errorMessage.value = error.response.data?.message || "Erreur serveur.";
    } else if (error.request) {
      console.error("Erreur Axios (request):", error.request);
      errorMessage.value =
        "Aucune réponse du serveur. Vérifie ta connexion ou CORS.";
    } else {
      console.error("Erreur Axios (message):", error);
      errorMessage.value = error.message;
    }
    const msg = error.response?.data?.message || response;
    errorMessage.value = msg;
    toast.add({
      title: "Erreur de connexion",
      description: msg,
      color: "error",
    });
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div
    class="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900"
  >
    <div
      class="flex w-full max-w-4xl bg-white dark:bg-gray-800 shadow-lg rounded-lg overflow-hidden"
    >
      <!-- Section gauche : Logo + texte -->
      <div
        class="w-1/2 p-8 flex flex-col justify-center items-center text-white bg-cover bg-center"
        style="background-image: url('/logo.png')"
      >
        <h2 class="text-3xl font-bold mb-2 bg-black/50 px-1 py-2 rounded">
          Bienvenue
        </h2>
        <p
          class="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center text-sm bg-black/30 px-3 py-1 rounded w-[90%]"
        >
          Connectez-vous pour accéder à votre tableau de bord
        </p>
      </div>

      <!-- Section droite : Formulaire -->
      <div class="w-1/2 p-8 flex flex-col justify-center">
        <UCard class="w-full max-w-sm">
          <template #header>
            <h1 class="text-2xl font-bold text-center">Connexion</h1>
          </template>

          <UForm
            :state="state"
            class="space-y-6 flex flex-col items-center"
            @submit="handleLogin"
          >
            <UFormField label="Email" name="email" class="w-full max-w-md">
              <UInput
                size="xl"
                v-model="state.email"
                type="email"
                placeholder="you@example.com"
                icon="i-heroicons-envelope"
                class="w-full"
              />
            </UFormField>

            <UFormField
              label="Mot de passe"
              name="password"
              class="w-full max-w-md"
            >
              <UInput
                size="xl"
                v-model="state.password"
                type="password"
                placeholder="Mot de passe"
                icon="i-heroicons-lock-closed"
                class="w-full"
              />
            </UFormField>

            <UButton
              type="submit"
              block
              :loading="isLoading"
              class="w-full max-w-md"
            >
              Se connecter
            </UButton>
          </UForm>

          <template #footer>
            <p class="text-sm text-center mt-4">
              Pas encore de compte ?
              <NuxtLink to="/register" class="text-primary font-medium"
                >S'inscrire</NuxtLink
              >
            </p>
          </template>
        </UCard>
      </div>
    </div>
  </div>
</template>
