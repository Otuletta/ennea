const RESEND = 'https://api.resend.com/emails';

export type SendCode = (email: string, code: string) => Promise<void>;

export function resend(key: string, from: string): SendCode {
  return async (email, code) => {
    const response = await fetch(RESEND, {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [email],
        subject: `${code} es tu código de Sudoku`,
        text: [
          `Tu código para entrar en Sudoku es ${code}.`,
          'Caduca en 10 minutos.',
          'Si no lo has pedido tú, puedes ignorar este correo.',
        ].join('\n\n'),
      }),
    });
    if (!response.ok) {
      throw new Error(`The code could not be sent (${response.status}: ${await response.text()})`);
    }
  };
}
