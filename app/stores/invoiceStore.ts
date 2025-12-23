import { defineStore } from "pinia";
import type { AxiosInstance } from "axios";
import type { Reservation } from "./reservation"; // Importer pour la relation

export interface Invoice {
  id: number;
  reservation_id: number;
  invoice_number: string;
  total_amount: number;
  status: "unpaid" | "paid" | "void";
  issued_date: string;
  reservation: Reservation; // Contient les détails du client et de la chambre
}

export const useInvoiceStore = defineStore("invoice", {
  state: () => ({
    invoices: [] as Invoice[],
    isLoading: false,
  }),

  actions: {
    async fetchAll() {
      if (this.invoices.length > 0 && !this.isLoading) return;
      this.isLoading = true;
      const { $api } = useNuxtApp();
      try {
        const response = await ($api as AxiosInstance).get("/invoices");
        this.invoices = response.data.data;
      } catch (error) {
        useToast().add({
          title: "Erreur",
          description: "Impossible de charger les factures.",
          color: "error",
        });
      } finally {
        this.isLoading = false;
      }
    },

    async generate(reservationId: number) {
      const { $api } = useNuxtApp();
      const response = await ($api as AxiosInstance).post(
        `/invoices/generate/${reservationId}`
      );
      this.invoices.unshift(response.data.invoice); // Ajoute la nouvelle facture à la liste
      return response.data.invoice;
    },

    async markAsPaid(id: number) {
      const { $api } = useNuxtApp();
      const response = await ($api as AxiosInstance).patch(
        `/invoices/${id}/pay`
      );
      const index = this.invoices.findIndex((inv) => inv.id === id);
      if (index !== -1) {
        this.invoices[index] = response.data.invoice;
      }
    },
  },
});
