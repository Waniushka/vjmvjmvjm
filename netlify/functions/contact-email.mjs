/* Déclenchée par Netlify à chaque soumission vérifiée (hors spam). Si l'envoi échoue, l'erreur est dans
   les logs de la fonction et le message reste dans Netlify → Forms → contact. */
import nodemailer from "nodemailer";
import { contactMail } from "../../src/lib/contact-mail.mjs";

export default {
  async formSubmitted(event) {
    const { SMTP_USER: user, SMTP_PASS: pass } = process.env;
    if (!user || !pass) throw new Error("SMTP_USER ou SMTP_PASS manquant dans Netlify");
    const transport = nodemailer.createTransport({
      host: "mail.infomaniak.com", port: 587, requireTLS: true, auth: { user, pass },
    });
    await transport.sendMail(await contactMail(event.data, user));
  },
};
