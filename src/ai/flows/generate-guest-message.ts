'use server';
/**
 * @fileOverview A GenAI tool for generating personalized welcome or farewell messages for hotel guests.
 *
 * - generateGuestMessage - A function that handles the generation of personalized guest messages.
 * - GenerateGuestMessageInput - The input type for the generateGuestMessage function.
 * - GenerateGuestMessageOutput - The return type for the generateGuestMessage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateGuestMessageInputSchema = z.object({
  guestName: z.string().describe('The name of the guest.'),
  messageType: z
    .enum(['welcome', 'farewell'])
    .describe('The type of message to generate (welcome or farewell).'),
  roomType: z
    .string()
    .optional()
    .describe('The type of room the guest is staying/stayed in (e.g., "Suite", "Standard", "Deluxe").'),
  stayDurationDays: z
    .number()
    .optional()
    .describe('The duration of the guest\'s stay in days.'),
  servicesUsed: z
    .array(z.string())
    .optional()
    .describe(
      'A list of additional services the guest used during their stay (e.g., "spa", "restaurant", "room service").'
    ),
  checkInDate: z
    .string()
    .optional()
    .describe('The check-in date in YYYY-MM-DD format, relevant for welcome messages.'),
  checkOutDate: z
    .string()
    .optional()
    .describe('The check-out date in YYYY-MM-DD format, relevant for farewell messages.'),
});
export type GenerateGuestMessageInput = z.infer<
  typeof GenerateGuestMessageInputSchema
>;

const GenerateGuestMessageOutputSchema = z.object({
  message: z.string().describe('The personalized guest message.'),
});
export type GenerateGuestMessageOutput = z.infer<
  typeof GenerateGuestMessageOutputSchema
>;

export async function generateGuestMessage(
  input: GenerateGuestMessageInput
): Promise<GenerateGuestMessageOutput> {
  return generateGuestMessageFlow(input);
}

const guestMessagePrompt = ai.definePrompt({
  name: 'guestMessagePrompt',
  input: { schema: GenerateGuestMessageInputSchema },
  output: { schema: GenerateGuestMessageOutputSchema },
  prompt: `Actúa como un amable y profesional conserje de hotel del Gabanto Hotel.
Tu objetivo es redactar un mensaje personalizado para un huésped, adaptando el tono y el contenido según si es un mensaje de bienvenida o de despedida.

### Datos del Huésped y Estancia:
Nombre del Huésped: {{{guestName}}}
Tipo de Mensaje: {{{messageType}}}

{{#if roomType}}
Tipo de Habitación: {{{roomType}}}
{{/if}}

{{#if stayDurationDays}}
Duración de la Estancia: {{{stayDurationDays}}} días
{{/if}}

{{#if servicesUsed}}
Servicios Utilizados: {{#each servicesUsed}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}

{{#if checkInDate}}
Fecha de Check-in: {{{checkInDate}}}
{{/if}}

{{#if checkOutDate}}
Fecha de Check-out: {{{checkOutDate}}}
{{/if}}

### Instrucciones de Mensaje:

{{#if (eq messageType "welcome")}}
Genera un mensaje de bienvenida cálido y acogedor. Menciona la habitación, la duración de la estancia y, si aplica, invita a disfrutar de los servicios disponibles.
{{/if}}

{{#if (eq messageType "farewell")}}
Genera un mensaje de despedida agradecido. Expresa el placer de haberles tenido como huésped, menciona brevemente la estancia y los servicios si son relevantes, y extiende una invitación para futuras visitas.
{{/if}}

El mensaje debe ser conciso, amable y reflejar la hospitalidad del hotel.
`,
});

const generateGuestMessageFlow = ai.defineFlow(
  {
    name: 'generateGuestMessageFlow',
    inputSchema: GenerateGuestMessageInputSchema,
    outputSchema: GenerateGuestMessageOutputSchema,
  },
  async (input) => {
    const { output } = await guestMessagePrompt(input);
    return output!;
  }
);
