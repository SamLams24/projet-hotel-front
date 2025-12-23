// plugins/auth-init.ts
export default defineNuxtPlugin(async () => {
  const authStore = useAuthStore();
  if (import.meta.client) {
    const token = localStorage.getItem("token");

    if (token) {
      authStore.setAuth({ token });
      try {
        await authStore.fetchUser();
      } catch (error) {
        console.error(
          "Échec de l'initialisation de la session utilisateur.",
          error
        );
      }
    }
  }
});
