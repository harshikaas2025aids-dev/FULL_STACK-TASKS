import { Code2, Compass, Lightbulb, Sparkles, Terminal } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const SUGGESTED_PROMPTS = [
  {
    icon: Lightbulb,
    title: 'Explain a concept',
    prompt: 'Explain how React useContext works with a simple dark mode example.',
  },
  {
    icon: Code2,
    title: 'Write Express middleware',
    prompt: 'Show me how rate limiting protects an Express.js REST API from abuse.',
  },
  {
    icon: Terminal,
    title: 'Debug a Node error',
    prompt: 'What causes CORS errors between React and Express, and how do I fix them?',
  },
  {
    icon: Compass,
    title: 'Plan a study roadmap',
    prompt: 'Create a concise 7-day plan to master Tailwind CSS and shadcn/ui.',
  },
];

export function EmptyState({ onSelectPrompt }) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center px-4 py-12 sm:px-6">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shadow-xs">
        <Sparkles className="h-6 w-6" />
      </div>
      <h1 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
        What can I help with?
      </h1>
      <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
        Ask anything — powered securely by Google Gemini through your Express backend.
      </p>

      <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {SUGGESTED_PROMPTS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={() => onSelectPrompt(item.prompt)}
              className="text-left cursor-pointer group"
            >
              <Card className="h-full border-border/80 transition-colors hover:border-foreground/25 hover:bg-accent/50">
                <CardContent className="flex items-start gap-3 p-4">
                  <div className="mt-0.5 rounded-lg bg-secondary p-2 text-muted-foreground group-hover:text-foreground">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{item.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                      {item.prompt}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}
