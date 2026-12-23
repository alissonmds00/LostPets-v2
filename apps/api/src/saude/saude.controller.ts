import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';

@Controller('health')
export class SaudeController {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  @Get()
  async verificar() {
    try {
      await this.banco.execute(sql`select 1`);
    } catch (erro) {
      // Qualquer que seja o motivo, sem consultar o banco a API não está saudável.
      throw new ServiceUnavailableException(undefined, { cause: erro });
    }
    return { status: 'ok' };
  }
}
