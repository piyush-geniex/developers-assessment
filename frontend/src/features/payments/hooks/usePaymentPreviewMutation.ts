import { useMutation } from "@tanstack/react-query";
import { PaymentPreviewParams } from "../types";
import { previewPayment } from "../api";

export function usePaymentPreviewMutation() {
  return useMutation({
    mutationFn: (params: PaymentPreviewParams) => previewPayment(params),
  });
}
