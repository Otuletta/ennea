import type { SendMail } from './mail';

const RESEND = 'https://api.resend.com/emails';

export function resend(key: string, from: string): SendMail {
  return async (mail) => {
    const response = await fetch(RESEND, {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from, ...mail }),
    });
    if (!response.ok) {
      throw new Error(`The mail could not be sent (${response.status}: ${await response.text()})`);
    }
  };
}
