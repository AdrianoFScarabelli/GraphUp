import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { NewTransaction, Transaction } from "../../types/transaction";
import { getCategoriesByType } from "../../data/categories";
import { Field } from "../ui/Field";
import {
  transactionFormSchema,
  type TransactionFormValues,
} from "../../schemas/transactionSchema";
import { centsToInputValue, parseCurrencyToCents } from "../../utils/currency";
import { getTodayIsoDate } from "../../utils/dates";

interface TransactionFormProps {
  transaction?: Transaction;
  isSubmitting?: boolean;
  submitError?: string;
  onSubmit: (data: NewTransaction) => void;
  onCancel: () => void;
}

export function TransactionForm({
  transaction,
  isSubmitting = false,
  submitError,
  onSubmit,
  onCancel,
}: TransactionFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: transaction
      ? {
          type: transaction.type,
          amount: centsToInputValue(transaction.amountInCents),
          date: transaction.date,
          description: transaction.description,
          categoryId: transaction.categoryId,
        }
      : {
          type: "expense",
          amount: "",
          date: getTodayIsoDate(),
          description: "",
          categoryId: "",
        },
  });

  const type = useWatch({ control, name: "type" });

  const resetCategory = () => setValue("categoryId", "");

  function submit(values: TransactionFormValues) {
    onSubmit({
      type: values.type,
      amountInCents: parseCurrencyToCents(values.amount),
      date: values.date,
      description: values.description,
      categoryId: values.categoryId,
    });
  }

  return (
    <form className="form" onSubmit={handleSubmit(submit)} noValidate>
      <div className="segmented" role="radiogroup" aria-label="Tipo da transação">
        <label className="segmented-option segmented-option--expense">
          <input type="radio" value="expense" {...register("type", { onChange: resetCategory })} />
          <span>Despesa</span>
        </label>
        <label className="segmented-option segmented-option--income">
          <input type="radio" value="income" {...register("type", { onChange: resetCategory })} />
          <span>Receita</span>
        </label>
      </div>

      <div className="form-row">
        <Field label="Valor" htmlFor="transaction-amount" error={errors.amount?.message}>
          <input
            id="transaction-amount"
            className="input"
            inputMode="decimal"
            placeholder="0,00"
            autoComplete="off"
            aria-invalid={Boolean(errors.amount)}
            {...register("amount")}
          />
        </Field>

        <Field label="Data" htmlFor="transaction-date" error={errors.date?.message}>
          <input
            id="transaction-date"
            type="date"
            className="input"
            aria-invalid={Boolean(errors.date)}
            {...register("date")}
          />
        </Field>
      </div>

      <Field
        label="Descrição"
        htmlFor="transaction-description"
        error={errors.description?.message}
      >
        <input
          id="transaction-description"
          className="input"
          autoComplete="off"
          aria-invalid={Boolean(errors.description)}
          {...register("description")}
        />
      </Field>

      <Field label="Categoria" htmlFor="transaction-category" error={errors.categoryId?.message}>
        <select
          id="transaction-category"
          className="select"
          aria-invalid={Boolean(errors.categoryId)}
          {...register("categoryId")}
        >
          <option value="">Selecione uma categoria</option>
          {getCategoriesByType(type).map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </Field>

      {submitError && (
        <p role="alert" className="error-message">
          {submitError}
        </p>
      )}

      <div className="form-actions">
        <button type="button" className="button-ghost" onClick={onCancel} disabled={isSubmitting}>
          Cancelar
        </button>
        <button type="submit" className="button-primary" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </form>
  );
}