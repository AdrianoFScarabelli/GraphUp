import { z } from "zod";
import { getCategoryById } from "../data/categories";
import { parseCurrencyToCents } from "../utils/currency";

export const transactionFormSchema = z
  .object({
    type: z.enum(["income", "expense"]),
    amount: z.string().refine((value) => parseCurrencyToCents(value) > 0, {
      error: "Informe um valor maior que zero",
    }),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Informe uma data válida" }),
    description: z
      .string()
      .trim()
      .min(1, { error: "Informe uma descrição" })
      .max(60, { error: "Use no máximo 60 caracteres" }),
    categoryId: z.string().min(1, { error: "Selecione uma categoria" }),
  })
  // Regra que cruza dois campos: a categoria precisa ser do mesmo tipo da transação
  .refine((data) => getCategoryById(data.categoryId)?.type === data.type, {
    path: ["categoryId"],
    error: "A categoria não combina com o tipo escolhido",
  });

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;