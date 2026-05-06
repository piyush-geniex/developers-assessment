import { useMutation } from "@tanstack/react-query";
import { confirmPayment } from "../api";
import { PaymentConfirmRequest } from "../types";

export function usePaymentConfirmMutation() {
  return useMutation({
    mutationFn: (params: PaymentConfirmRequest) => confirmPayment(params),
  });
}
