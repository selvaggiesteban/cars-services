/**
 * Cliente SMTP mínimo para Gmail sobre cloudflare:sockets (SSL directo, puerto 465).
 * Soporta AUTH LOGIN y mensajes texto + HTML alternativos.
 */
import { connect } from 'cloudflare:sockets';

interface SmtpMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

interface SmtpEnv {
  GMAIL_USER: string;
  GMAIL_APP_PASSWORD: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
}

function toBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** Base64 en líneas de 76 caracteres (cuerpo del mensaje). */
function bodyBase64(value: string): string {
  return toBase64(value).replace(/.{1,76}/g, '$&\r\n');
}

function encodeSubject(value: string): string {
  return /[^\x20-\x7e]/.test(value) ? `=?UTF-8?B?${toBase64(value)}?=` : value;
}

export async function sendEmail(env: SmtpEnv, message: SmtpMessage): Promise<void> {
  const host = env.SMTP_HOST ?? 'smtp.gmail.com';
  const port = Number(env.SMTP_PORT ?? '465');
  const socket = connect(`${host}:${port}`, { secureTransport: 'on', allowHalfOpen: false });
  const writer = socket.writable.getWriter();
  const reader = socket.readable.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = '';

  const readResponse = async (): Promise<{ code: number; text: string }> => {
    // SMTP responde con líneas "250-..." y cierra con "250 ...".
    while (!/\r?\n\d{3} [^\r\n]*\r?\n/.test(buffer) && !/^\d{3} [^\r\n]*\r?\n$/.test(buffer)) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
    }
    const code = Number(buffer.slice(0, 3));
    const text = buffer;
    buffer = '';
    return { code, text };
  };

  const command = async (line: string, expected: number[]): Promise<void> => {
    await writer.write(encoder.encode(`${line}\r\n`));
    const response = await readResponse();
    if (!expected.includes(response.code)) {
      throw new Error(`SMTP ${response.code}: ${response.text.slice(0, 300)}`);
    }
  };

  try {
    const greeting = await readResponse();
    if (greeting.code !== 220) throw new Error(`SMTP greeting ${greeting.code}`);

    await command('EHLO cars-services.pages.dev', [250]);
    await command('AUTH LOGIN', [334]);
    await command(toBase64(env.GMAIL_USER), [334]);
    await command(toBase64(env.GMAIL_APP_PASSWORD.replaceAll(' ', '')), [235]);
    await command(`MAIL FROM:<${env.GMAIL_USER}>`, [250]);
    await command(`RCPT TO:<${message.to}>`, [250, 251]);
    await command('DATA', [354]);

    const boundary = `----=_cars_${crypto.randomUUID()}`;
    const headers = [
      `From: ${env.GMAIL_USER}`,
      `To: ${message.to}`,
      `Subject: ${encodeSubject(message.subject)}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      `Date: ${new Date().toUTCString()}`,
      'Message-ID: <' + crypto.randomUUID() + '@cars-services.pages.dev>',
    ].join('\r\n');

    const body = [
      headers,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      bodyBase64(message.text),
      `--${boundary}`,
      'Content-Type: text/html; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      bodyBase64(message.html),
      `--${boundary}--`,
      '.',
      '',
    ].join('\r\n');

    await writer.write(encoder.encode(body));
    const dataResponse = await readResponse();
    if (dataResponse.code !== 250) throw new Error(`SMTP DATA ${dataResponse.code}`);
    await command('QUIT', [221]);
  } finally {
    try {
      await writer.close();
    } catch {
      // el socket puede ya estar cerrado
    }
  }
}
