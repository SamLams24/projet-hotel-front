<script setup lang="ts">
import { useAuthStore } from "~/stores/auth";

definePageMeta({
  layout: false,
});

const authStore = useAuthStore();
const toast = useToast();

const state = reactive({
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
});

const isLoading = ref(false);

async function handleRegister() {
  isLoading.value = true;
  try {
    await authStore.register(state);
    toast.add({ title: "Création de compte réussie !", color: "success" });
    toast.add({
      title:
        "Veuillez obtenir auprès de votre administrateur la validation de votre compte pour vous connecter",
      color: "success",
    });
  } catch (error: any) {
    toast.add({
      title: "Erreur de création de compte",
      description: error.response?.data?.message || "Une erreur est survenue.",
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
      <!-- Section droite : Formulaire -->
      <div class="w-1/2 p-8 flex flex-col justify-center">
        <UCard class="w-full max-w-sm">
          <template #header>
            <h1 class="text-2xl font-bold text-center">Créez votre Compte</h1>
          </template>

          <UForm
            :state="state"
            class="space-y-6 flex flex-col items-center"
            @submit="handleRegister"
          >
            <UFormField label="Nom" name="nom" class="w-full max-w-md">
              <UInput
                size="xl"
                v-model="state.name"
                type="text"
                placeholder="Samuel Dupont"
                icon="i-heroicons-envelope"
                class="w-full"
              />
            </UFormField>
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

              <UInput
                size="xl"
                v-model="state.password_confirmation"
                type="password"
                placeholder="Confirmation du mot de passe"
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
              Créer un compte
            </UButton>
          </UForm>

          <template #footer>
            <p class="text-sm text-center mt-4">
              Déjà un compte ?
              <NuxtLink to="/login" class="text-primary font-medium"
                >Connectez-vous</NuxtLink
              >
            </p>
          </template>
        </UCard>
      </div>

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
          Créez un compte, Il sera validé par un administrateur pour vous
          permettre d'accéder au tableau de bord.
        </p>
      </div>
    </div>
  </div>
</template>
