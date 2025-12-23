<script setup lang="ts">
import { onMounted, computed, ref, h } from "vue";
import { useInvoiceStore, type Invoice } from "~/stores/invoiceStore";
import { useAuthStore } from "~/stores/auth";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import type { ColumnDef } from "@tanstack/vue-table";

definePageMeta({
  layout: "default",
  middleware: ["01-auth"] as unknown as any,
  permission: "invoice-list",
});

const authStore = useAuthStore();
const invoiceStore = useInvoiceStore();
const { invoices, isLoading } = storeToRefs(invoiceStore);
const router = useRouter();

onMounted(() => {
  invoiceStore.fetchAll();
});

/**
 * Normalise la source des factures : accepte un tableau direct
 * ou un objet { data: [...] } — et renvoie toujours un tableau plat.
 */
const rows = computed(() => {
  const v = invoices.value as any;
  if (!v) return [];
  if (Array.isArray(v)) return v;
  if (v.data && Array.isArray(v.data)) return v.data;
  return [];
});

/**
 * Colonnes pour TanStack / UTable.
 * IMPORTANT : fournir `id` + `accessorKey` (ou au moins `id`) pour éviter l'erreur.
 */
const columns = ref<ColumnDef<Invoice>[]>([
  { id: "invoice_number", accessorKey: "invoice_number", header: "N° Facture" },
  { id: "client", accessorKey: "client", header: "Client" },
  { id: "total_amount", accessorKey: "total_amount", header: "Montant Total" },
  { id: "status", accessorKey: "status", header: "Statut" },
  { id: "issued_date", accessorKey: "issued_date", header: "Date d'émission" },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) =>
      h(
        "div",
        { class: "flex items-center justify-end gap-2" },
        [
          h(
            "button",
            {
              class:
                "px-2 py-1 rounded border text-sm bg-white hover:bg-gray-50",
              onClick: () => router.push(`/admin/invoices/${row.original.id}`),
            },
            "Voir"
          ),
          row.original.status === "unpaid" &&
          authStore.can("invoice-update-status")
            ? h(
                "button",
                {
                  class:
                    "px-2 py-1 rounded border text-sm text-green-600 bg-white hover:bg-green-50",
                  onClick: () => handleMarkAsPaid(row.original),
                },
                "Marquer payée"
              )
            : null,
        ].filter(Boolean)
      ),
  },
]);

// Utils
const toast = useToast();
const formatPrice = (value: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF" }).format(
    value ?? 0
  );
const formatDate = (date?: string) =>
  date
    ? new Date(date).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "-";

async function handleMarkAsPaid(inv: Invoice) {
  if (!authStore.can("invoice-update-status")) {
    toast.add({ title: "Accès refusé", color: "error" });
    return;
  }
  try {
    await invoiceStore.markAsPaid(inv.id);
    toast.add({ title: "Facture marquée payée", color: "success" });
  } catch (err: any) {
    toast.add({
      title: "Erreur",
      description: err?.response?.data?.message ?? "Erreur inconnue",
      color: "error",
    });
  }
}
</script>

<template>
  <UDashboardPanel grow>
    <UDashboardNavbar title="Gestion de la Facturation" />

    <div class="p-4">
      <!-- Message si pas de factures -->
      <div
        v-if="!isLoading && rows.length === 0"
        class="p-8 text-center text-gray-500"
      >
        Aucune facture pour le moment.
      </div>

      <!-- Passe un tableau plat dans la prop "data" -->
      <UTable v-else :columns="columns" :data="rows" :loading="isLoading">
        <!-- Les slots reçoivent `row` ; accéder aux données via row.original -->
        <template #client-data="{ row }">
          {{
            (row.original as unknown as Invoice).reservation?.user?.name ??
            "N/A"
          }}
        </template>

        <template #total_amount-data="{ row }">
          <span class="font-medium">{{
            formatPrice((row.original as unknown as Invoice).total_amount)
          }}</span>
        </template>

        <template #status-data="{ row }">
          <UBadge
            :color="
              String((row.original as unknown as Invoice).status ?? '').toLowerCase() === 'paid'
                ? 'success'
                : String((row.original as unknown as Invoice).status ?? '').toLowerCase() === 'void'
                ? 'error'
                : 'neutral'
            "
            variant="subtle"
          >
            {{ (row.original as unknown as Invoice).status ?? "-" }}
          </UBadge>
        </template>

        <template #issued_date-data="{ row }">
          {{ formatDate((row.original as unknown as Invoice).issued_date) }}
        </template>

        <template #actions-data="{ row }">
          <div class="flex items-center justify-end gap-2">
            <UButton
              icon="i-heroicons-eye"
              size="sm"
              color="neutral"
              variant="ghost"
              aria-label="Voir le détail"
              @click="
                router.push(
                  `/admin/invoices/${(row.original as unknown as Invoice).id}`
                )
              "
            />
            <UButton
              v-if="
                (row.original as unknown as Invoice).status === 'unpaid' &&
                authStore.can('invoice-update-status')
              "
              size="sm"
              @click="handleMarkAsPaid(row.original as unknown as Invoice)"
            >
              Marquer comme payée
            </UButton>
          </div>
        </template>
      </UTable>
    </div>
  </UDashboardPanel>
</template>
