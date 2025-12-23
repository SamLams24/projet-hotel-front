export default defineNuxtRouteMiddleware((to, from) => {
  // Le plugin '02.auth.ts' a déjà fait son travail. On peut faire confiance au store.
  const authStore = useAuthStore();

  const publicRoutes = ["/login", "/register"];
  const isGoingToPublicRoute = publicRoutes.includes(to.path);

  // --- CAS 1: L'utilisateur N'EST PAS authentifié ---
  if (!authStore.isAuthenticated) {
    if (!isGoingToPublicRoute) {
      // Pas authentifié et essaie d'accéder à une page privée -> redirection.
      return navigateTo("/login");
    }
    // Laisse passer vers les pages publiques.
    return;
  }

  // --- CAS 2: L'utilisateur EST authentifié ---
  if (isGoingToPublicRoute) {
    // Déjà connecté et essaie d'aller sur /login -> redirection vers la page d'accueil.
    return navigateTo("/");
  }

  // --- CAS 3: Vérification des permissions pour la route cible ---
  const requiredPermission = to.meta.permission as string | undefined;

  if (requiredPermission && !authStore.can(requiredPermission)) {
    useToast().add({ title: "Accès non autorisé", color: "error" });
    return false;
  }

  // Si tout est en ordre, la navigation continue.
  return;
});
