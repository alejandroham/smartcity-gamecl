import { Logger } from '@nestjs/common';
import type { Env } from '../../platform/config/env';
import { maskEmail } from '../domain/email';
import type { EmailSender } from '../domain/ports';

/** Solo para desarrollo: muestra el código en la consola en vez de enviarlo. */
export class ConsoleEmailSender implements EmailSender {
  private readonly logger = new Logger('CorreoLocal');

  async sendOtp(email: string, code: string): Promise<void> {
    this.logger.log(`Código para ${maskEmail(email)}: ${code}`);
  }
}

/** Mientras no se elija proveedor (docs/MVP.md), producción no arranca: jamás escribe códigos en sus logs. */
export function createEmailSender(nodeEnv: Env['NODE_ENV']): EmailSender {
  if (nodeEnv === 'production') throw new Error('Falta configurar el proveedor de correo para producción.');
  return new ConsoleEmailSender();
}
