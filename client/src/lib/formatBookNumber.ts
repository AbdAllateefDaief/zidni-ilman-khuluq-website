/** رقم الكتاب بالأرقام العربية الهندية (١، ٢، ٣…) */
export function formatBookNumber(order: number): string {
  try {
    return new Intl.NumberFormat("ar", { numberingSystem: "arab" }).format(order);
  } catch {
    return String(order);
  }
}
