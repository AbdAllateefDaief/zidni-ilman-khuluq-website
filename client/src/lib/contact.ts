/** مشرف السلسلة */
export const SUPERVISOR_PHONE = "+963968346818";
export const SUPERVISOR_PHONE_TEL = `tel:${SUPERVISOR_PHONE}`;
export function whatsappLink(message: string) {
  return `https://wa.me/${SUPERVISOR_PHONE.slice(1)}?text=${encodeURIComponent(message)}`;
}
export const SUPERVISOR_WHATSAPP = whatsappLink("السلام عليكم، استفسار عن سلسلة زدني علمًا وخلقًا");
