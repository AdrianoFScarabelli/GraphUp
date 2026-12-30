import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  addTransaction,
  deleteTransaction,
  updateTransaction,
} from "../services/transactionService";
import type { NewTransaction } from "../types/transaction";
import { transactionsQueryKey } from "./useTransactions";

export function useAddTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: NewTransaction) => addTransaction(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: transactionsQueryKey });
      toast.success("Transação criada");
    },
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: NewTransaction }) =>
      updateTransaction(id, data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: transactionsQueryKey });
      toast.success("Transação atualizada");
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTransaction(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: transactionsQueryKey });
      toast.success("Transação excluída");
    },
  });
}