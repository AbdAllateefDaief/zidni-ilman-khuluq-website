/** مشرف السلسلة */
export const SUPERVISOR_PHONE = "+963968346818";
export const SUPERVISOR_PHONE_TEL = `tel:${SUPERVISOR_PHONE}`;
export const SUPERVISOR_WHATSAPP =
  `https://wa.me/${SUPERVISOR_PHONE.slice(1)}?text=` +
  encodeURIComponent("السلام عليكم، استفسار عن سلسلة زدني علمًا وخلقًا");
