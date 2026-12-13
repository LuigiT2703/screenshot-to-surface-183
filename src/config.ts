// Configurações editáveis do protótipo.

/**
 * WhatsApp que recebe os contatos da landing (/site).
 * Só números: 55 (Brasil) + DDD + celular. Valor provisório: troque pelo número real.
 */
export const WHATSAPP_CONTATO = "5511999999999";

export const WHATSAPP_MENSAGEM = "Oi! Vi o PetZap e quero testar no meu banho e tosa.";

/** Link do botão "Quero testar grátis". */
export const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_CONTATO}?text=${encodeURIComponent(WHATSAPP_MENSAGEM)}`;
