/** Número no formato internacional (55 + DDD 82 + nº). */
const WHATSAPP_NUMBER = '5582987199870';

/** Link `wa.me` para a conversa com o John, com a mensagem já preenchida. */
export const whatsappUrl = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
