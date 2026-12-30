import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTransactions } from "../hooks/useTransactions";
import {
  useAddTransaction,
  useDeleteTransaction,
  useUpdateTransaction,
} from "../hooks/useTransactionMutations";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { TransactionsTable } from "../components/transactions/TransactionsTable";
import { TransactionForm } from "../components/transactions/TransactionForm";
import { Modal } from "../components/ui/Modal";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { getCategoriesByType } from "../data/categories";
import type { NewTransaction, Transaction } from "../types/transaction";
import { formatCurrency } from "../utils/currency";
import { formatMonthLabel } from "../utils/dates";
import { getAvailableMonths, getTotals } from "../utils/summaries";
import { filterTransactions, type TransactionFilters } from "../utils/transactionFilters";
import { TransactionsSkeleton } from "../components/transactions/TransactionsSkeleton";

type FormState = { mode: "create" } | { mode: "edit"; transaction: Transaction } | null;

export function TransactionsPage() {
  const { data: transactions, isPending, isError } = useTransactions();
  const addMutation = useAddTransaction();
  const updateMutation = useUpdateTransaction();
  const deleteMutation = useDeleteTransaction();

  const [searchParams, setSearchParams] = useSearchParams();
  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebouncedValue(searchText, 300);

  const [formState, setFormState] = useState<FormState>(null);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);

  const typeParam = searchParams.get("tipo");
  const filters: TransactionFilters = {
    month: searchParams.get("mes") ?? "all",
    type: typeParam === "income" || typeParam === "expense" ? typeParam : "all",
    categoryId: searchParams.get("categoria") ?? "all",
    search: debouncedSearch,
  };

  const months = useMemo(() => getAvailableMonths(transactions ?? []), [transactions]);

  const filtered = filterTransactions(transactions ?? [], filters);
  const totals = getTotals(filtered);

  const hasActiveFilters =
    filters.month !== "all" ||
    filters.type !== "all" ||
    filters.categoryId !== "all" ||
    searchText !== "";

  const saveMutation = formState?.mode === "edit" ? updateMutation : addMutation;

  function updateFilter(key: "mes" | "tipo" | "categoria", value: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === "all") next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );
  }

  function clearFilters() {
    setSearchParams({}, { replace: true });
    setSearchText("");
  }

  function closeForm() {
    setFormState(null);
    addMutation.reset();
    updateMutation.reset();
  }

  function handleSave(data: NewTransaction) {
    if (formState?.mode === "edit") {
      updateMutation.mutate({ id: formState.transaction.id, data }, { onSuccess: closeForm });
    } else {
      addMutation.mutate(data, { onSuccess: closeForm });
    }
  }

  function closeDelete() {
    setTransactionToDelete(null);
    deleteMutation.reset();
  }

  function handleConfirmDelete() {
    if (!transactionToDelete) return;
    deleteMutation.mutate(transactionToDelete.id, { onSuccess: closeDelete });
  }

  if (isPending) return <TransactionsSkeleton />;
  if (isError) return <p>Não foi possível carregar as transações.</p>;

  const tableKey = `${filters.month}|${filters.type}|${filters.categoryId}|${filters.search}`;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Transações</h1>
          <p className="page-subtitle">Veja, filtre e gerencie suas movimentações</p>
        </div>

        <button
          type="button"
          className="button-primary"
          onClick={() => setFormState({ mode: "create" })}
        >
          + Nova transação
        </button>
      </div>

      <section className="filters">
        <input
          type="search"
          className="input filters-search"
          placeholder="Buscar por descrição ou categoria"
          aria-label="Buscar por descrição ou categoria"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />

        <select
          className="select"
          aria-label="Filtrar por mês"
          value={filters.month}
          onChange={(e) => updateFilter("mes", e.target.value)}
        >
          <option value="all">Todos os meses</option>
          {months.map((month) => (
            <option key={month} value={month}>
              {formatMonthLabel(month)}
            </option>
          ))}
        </select>

        <select
          className="select"
          aria-label="Filtrar por tipo"
          value={filters.type}
          onChange={(e) => updateFilter("tipo", e.target.value)}
        >
          <option value="all">Receitas e despesas</option>
          <option value="income">Receitas</option>
          <option value="expense">Despesas</option>
        </select>

        <select
          className="select"
          aria-label="Filtrar por categoria"
          value={filters.categoryId}
          onChange={(e) => updateFilter("categoria", e.target.value)}
        >
          <option value="all">Todas as categorias</option>
          <optgroup label="Receitas">
            {getCategoriesByType("income").map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Despesas">
            {getCategoriesByType("expense").map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </optgroup>
        </select>

        {hasActiveFilters && (
          <button type="button" className="button-ghost" onClick={clearFilters}>
            Limpar filtros
          </button>
        )}
      </section>

      <p className="results-summary">
        {filtered.length} {filtered.length === 1 ? "transação" : "transações"} · Receitas{" "}
        <span className="text-income">{formatCurrency(totals.income)}</span> · Despesas{" "}
        <span className="text-expense">{formatCurrency(totals.expense)}</span>
      </p>

      <section className="card card--flush">
        <TransactionsTable
          key={tableKey}
          transactions={filtered}
          onEdit={(transaction) => setFormState({ mode: "edit", transaction })}
          onDelete={setTransactionToDelete}
        />
      </section>

      {formState && (
        <Modal
          title={formState.mode === "edit" ? "Editar transação" : "Nova transação"}
          onClose={closeForm}
        >
          <TransactionForm
            transaction={formState.mode === "edit" ? formState.transaction : undefined}
            isSubmitting={saveMutation.isPending}
            submitError={
              saveMutation.isError
                ? "Não foi possível salvar a transação. Tente novamente."
                : undefined
            }
            onSubmit={handleSave}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {transactionToDelete && (
        <ConfirmDialog
          title="Excluir transação"
          message={`Excluir "${transactionToDelete.description}" (${formatCurrency(
            transactionToDelete.amountInCents,
          )})? Essa ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          isLoading={deleteMutation.isPending}
          errorMessage={
            deleteMutation.isError ? "Não foi possível excluir. Tente novamente." : undefined
          }
          onConfirm={handleConfirmDelete}
          onCancel={closeDelete}
        />
      )}
    </div>
  );
}