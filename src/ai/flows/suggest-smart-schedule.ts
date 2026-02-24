'use server';
/**
 * @fileOverview A Genkit flow for generating personalized schedule suggestions for student athletes.
 *
 * - suggestSmartSchedule - A function that generates an optimized daily study and training schedule.
 * - SmartScheduleSuggestionInput - The input type for the suggestSmartSchedule function.
 * - SmartScheduleSuggestionOutput - The return type for the suggestSmartSchedule function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SmartScheduleSuggestionInputSchema = z.object({
  academicTasks: z.array(
    z.object({
      description: z.string().describe('Description of the academic task (e.g., "Math homework", "History essay").'),
      deadline: z.string().describe('The deadline for the academic task (e.g., "2024-05-30", "tomorrow at 5 PM").'),
    })
  ).describe('A list of academic assignments, projects, and deadlines.'),
  trainingSessions: z.array(
    z.object({
      description: z.string().describe('Description of the training session (e.g., "Track practice", "Strength training").'),
      duration: z.string().describe('The duration of the training session (e.g., "1.5 hours", "60 minutes").'),
    })
  ).describe('A list of training sessions, games, and recovery periods.'),
  personalAvailability: z.array(
    z.object({
      day: z.string().describe('The day of the week (e.g., "Monday", "Tuesday").'),
      timeSlots: z.array(z.string().describe('Available time slots (e.g., "9:00 AM - 12:00 PM", "2:00 PM - 4:00 PM").')),
    })
  ).describe('Personal availability and preferred study/training times.'),
  currentDate: z.string().describe('The current date in "YYYY-MM-DD" format, used for scheduling context.'),
});
export type SmartScheduleSuggestionInput = z.infer<typeof SmartScheduleSuggestionInputSchema>;

const SmartScheduleSuggestionOutputSchema = z.object({
  dailySchedule: z.array(
    z.object({
      type: z.enum(['academic', 'training']).describe('Type of activity: academic or training.'),
      description: z.string().describe('Description of the scheduled task or session.'),
      startTime: z.string().describe('The start time of the activity (e.g., "10:00 AM").'),
      endTime: z.string().describe('The end time of the activity (e.g., "11:30 AM").'),
    })
  ).describe('A generated daily schedule balancing academic and training activities.'),
  rationale: z.string().describe('An explanation of how the schedule was optimized, considering deadlines and availability.'),
});
export type SmartScheduleSuggestionOutput = z.infer<typeof SmartScheduleSuggestionOutputSchema>;

export async function suggestSmartSchedule(input: SmartScheduleSuggestionInput): Promise<SmartScheduleSuggestionOutput> {
  return smartScheduleSuggestionFlow(input);
}

const suggestSmartSchedulePrompt = ai.definePrompt({
  name: 'suggestSmartSchedulePrompt',
  input: { schema: SmartScheduleSuggestionInputSchema },
  output: { schema: SmartScheduleSuggestionOutputSchema },
  prompt: `You are a smart schedule optimizer for student athletes. Your goal is to create a balanced daily schedule that optimizes academic work and training, considering personal availability and upcoming deadlines.

Here is the current date: {{{currentDate}}}

Academic Tasks:
{{#if academicTasks}}
{{#each academicTasks}}
- {{description}} (Deadline: {{deadline}})
{{/each}}
{{else}}
No academic tasks provided.
{{/if}}

Training Sessions:
{{#if trainingSessions}}
{{#each trainingSessions}}
- {{description}} (Duration: {{duration}})
{{/each}}
{{else}}
No training sessions provided.
{{/if}}

Personal Availability:
{{#if personalAvailability}}
{{#each personalAvailability}}
- {{day}}: {{#each timeSlots}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
{{/each}}
{{else}}
No specific availability provided. Assume general daily availability from 8 AM to 10 PM, with reasonable breaks for meals and rest.
{{/if}}

Based on the information above, please generate an optimal daily schedule that balances academic tasks and training. Prioritize tasks with closer deadlines and allocate appropriate time for each activity, respecting the provided availability. If no specific availability is given, make reasonable assumptions for a student athlete's day.

Also, provide a brief rationale for your scheduling decisions, highlighting how you balanced the various commitments.

Output the schedule in JSON format conforming to the SmartScheduleSuggestionOutputSchema.`,
});

const smartScheduleSuggestionFlow = ai.defineFlow(
  {
    name: 'smartScheduleSuggestionFlow',
    inputSchema: SmartScheduleSuggestionInputSchema,
    outputSchema: SmartScheduleSuggestionOutputSchema,
  },
  async (input) => {
    const { output } = await suggestSmartSchedulePrompt(input);
    return output!;
  }
);
