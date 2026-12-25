import { z } from 'zod';

/** O número do contato em E.164, como `+5571900000001`. */
export const whatsappSchema = z.string();
