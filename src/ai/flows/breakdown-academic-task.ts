'use server';
/**
 * @fileOverview A Genkit flow for breaking down complex academic assignments into sub-tasks with recommended timelines.
 *
 * - academicTaskBreakdown - A function that handles the academic task breakdown process.
 * - AcademicTaskBreakdownInput - The input type for the academicTaskBreakdown function.
 * - AcademicTaskBreakdownOutput - The return type for the academicTaskBreakdown function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AcademicTaskBreakdownInputSchema = z.object({
  assignmentName: z.string().describe('The name or title of the academic assignment.'),
  description: z.string().describe('A detailed description of the academic assignment, including requirements and scope.'),
  dueDate: z
    .string()
    .refine(val => !isNaN(new Date(val).getTime()), {message: 'Invalid date format'})
    .describe('The due date of the academic assignment in YYYY-MM-DD format.'),
});
export type AcademicTaskBreakdownInput = z.infer<typeof AcademicTaskBreakdownInputSchema>;

const SubTaskSchema = z.object({
  name: z.string().describe('The name of the sub-task.'),
  description: z.string().describe('A brief description of what needs to be done for this sub-task.'),
  recommendedDueDate: z
    .string()
    .refine(val => !isNaN(new Date(val).getTime()), {message: 'Invalid date format'})
    .describe('The recommended due date for this sub-task in YYYY-MM-DD format, considering the overall assignment due date.'),
  estimatedEffortHours: z.number().int().positive().describe('The estimated number of hours required to complete this sub-task.'),
});

const AcademicTaskBreakdownOutputSchema = z.object({
  subTasks: z.array(SubTaskSchema).describe('An array of sub-tasks with recommended timelines to complete the academic assignment.'),
  overallRecommendation: z.string().describe('An overall recommendation or strategy for tackling the assignment.'),
});
export type AcademicTaskBreakdownOutput = z.infer<typeof AcademicTaskBreakdownOutputSchema>;

export async function academicTaskBreakdown(
  input: AcademicTaskBreakdownInput
): Promise<AcademicTaskBreakdownOutput> {
  return academicTaskBreakdownFlow(input);
}

const academicTaskBreakdownPrompt = ai.definePrompt({
  name: 'academicTaskBreakdownPrompt',
  input: {schema: AcademicTaskBreakdownInputSchema},
  output: {schema: AcademicTaskBreakdownOutputSchema},
  prompt: `You are an expert academic planner and tutor for student athletes. Your goal is to help a student athlete break down a complex academic assignment into manageable sub-tasks with recommended timelines.

Here is the academic assignment details:
Assignment Name: {{{assignmentName}}}
Description: {{{description}}}
Due Date: {{{dueDate}}}

Based on the assignment details and due date, provide a structured breakdown of sub-tasks. Each sub-task should have a name, a description, a recommended due date (ensure these dates are logically ordered and lead up to the main assignment due date), and an estimated effort in hours. Also, provide an overall recommendation or strategy for tackling the assignment.

Ensure that the recommended due dates for sub-tasks are earlier than or equal to the main assignment due date, and that they are realistic given the estimated effort.`,
});

const academicTaskBreakdownFlow = ai.defineFlow(
  {
    name: 'academicTaskBreakdownFlow',
    inputSchema: AcademicTaskBreakdownInputSchema,
    outputSchema: AcademicTaskBreakdownOutputSchema,
  },
  async input => {
    const {output} = await academicTaskBreakdownPrompt(input);
    if (!output) {
      throw new Error('Failed to generate academic task breakdown.');
    }
    return output;
  }
);
