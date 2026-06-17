
'use server';

/**
 * @fileOverview An AI agent that summarizes PDF content, with OCR capabilities.
 *
 * - summarizePdfContent - A function that summarizes PDF content from text and/or images.
 * - SummarizePdfContentInput - The input type for the summarizePdfContent function.
 * - SummarizePdfContentOutput - The return type for the summarizePdfContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizePdfContentInputSchema = z.object({
  pdfText: z.string().optional().describe('The text content of the PDF to summarize.'),
  pageImages: z.array(z.string()).optional().describe('An array of page images as data URIs for OCR.'),
});
export type SummarizePdfContentInput = z.infer<
  typeof SummarizePdfContentInputSchema
>;

const SummarizePdfContentOutputSchema = z.object({
  summary: z.string().describe('The summary of the PDF content.'),
});
export type SummarizePdfContentOutput = z.infer<
  typeof SummarizePdfContentOutputSchema
>;

export async function summarizePdfContent(
  input: SummarizePdfContentInput
): Promise<SummarizePdfContentOutput> {
  return summarizePdfContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizePdfContentPrompt',
  input: {schema: SummarizePdfContentInputSchema},
  output: {schema: SummarizePdfContentOutputSchema},
  prompt: `You are an expert summarizer of documents. You will be provided with text content and/or a series of images from a PDF. If images are provided, perform OCR to extract the text. Then, provide a concise and informative summary of the entire document content.

  Extracted Text:
  {{{pdfText}}}

  {{#if pageImages}}
  Document Pages:
  {{#each pageImages}}
  {{media url=this}}
  {{/each}}
  {{/if}}
  `,
});

const summarizePdfContentFlow = ai.defineFlow(
  {
    name: 'summarizePdfContentFlow',
    inputSchema: SummarizePdfContentInputSchema,
    outputSchema: SummarizePdfContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
