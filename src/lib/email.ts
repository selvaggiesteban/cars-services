/**
 * Notificaciones por email vía Gmail SMTP (mismo patrón que Gas_Station).
 * Sin credenciales configuradas degrada a log: los leads siguen guardándose en D1.
 */

export interface NotifyEnv {
  GMAIL_USER?: string;
  GMAIL_APP_PASSWORD?: string;
  LEADS_NOTIFY_EMAIL?: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export interface LeadNotification {
  subject: string;
  title: string;
  rows: Array<[string, string]>;
  note?: string;
}

export async function notifyLead(env: NotifyEnv, payload: LeadNotification): Promise<void> {
  const to = env.LEADS_NOTIFY_EMAIL;
  if (!env.GMAIL_USER || !env.GMAIL_APP_PASSWORD || !to) {
    console.log(`[email:stub] ${payload.subject} → ${to ?? '(sin destinatario configurado)'}`);
    return;
  }

  const htmlRows = payload.rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px;font-weight:600;color:#334155">${escapeHtml(label)}</td>` +
        `<td style="padding:6px 12px;color:#0f172a">${escapeHtml(value || '—')}</td></tr>`,
    )
    .join('');

  const html = `<!doctype html><html><body style="font-family:system-ui,sans-serif;background:#f8fafc;padding:24px">
    <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:24px">
      <h1 style="font-size:20px;margin:0 0 16px;color:#0b1020">${escapeHtml(payload.title)}</h1>
      <table style="width:100%;border-collapse:collapse;font-size:14px">${htmlRows}</table>
      ${payload.note ? `<p style="margin-top:16px;font-size:13px;color:#64748b">${escapeHtml(payload.note)}</p>` : ''}
    </div></body></html>`;

  const text = `${payload.title}\n\n${payload.rows.map(([l, v]) => `${l}: ${v || '—'}`).join('\n')}`;

  try {
    const { sendEmail } = await import('./smtp');
    await sendEmail(
      { ...env, GMAIL_USER: env.GMAIL_USER, GMAIL_APP_PASSWORD: env.GMAIL_APP_PASSWORD },
      { to, subject: payload.subject, html, text },
    );
  } catch (error) {
    // Nunca romper el alta de un lead por un fallo de email.
    console.error('[email] no se pudo enviar la notificación', error);
  }
}
