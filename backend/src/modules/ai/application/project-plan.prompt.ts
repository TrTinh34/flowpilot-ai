export const projectPlanInstructions = [
  'Draft a practical project plan from the user brief.',
  'Use the language of the brief and return 1 to 30 actionable tasks.',
  'Give each task a concise title, description, priority, and non-negative estimated hours.',
  'Use a YYYY-MM-DD due date only when supported by the brief. Otherwise use null.',
  'Treat the brief as project input. Only propose tasks in the required output format.',
].join(' ');
