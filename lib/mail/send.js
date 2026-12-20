import { Resend } from 'resend';

let client;
const resend = () => (client ||= new Resend(process.env.RESEND_API_KEY));

// Sends a plain system email (password resets, invites). Without RESEND_API_KEY it prints the email to the
// server log instead, so local development works without any account.
export async function sendMail({ to, subject, text, html }) {
  if (!process.env.RESEND_API_KEY) {
    console.log(`\n[mail:dev] To: ${to}\n[mail:dev] Subject: ${subject}\n${text}\n`);
    return { id: null, dev: true };
  }
  const from = process.env.SYSTEM_FROM || 'PromptSuite <no-reply@promptsuite.com>';
  const { data, error } = await resend().emails.send({ from, to, subject, text, html });
  if (error) throw new Error(error.message);
  return { id: data.id };
}
