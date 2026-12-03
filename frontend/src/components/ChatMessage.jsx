import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy, Sparkles, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function CodeBlock({ className, children, ...props }) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : '';
  const codeText = String(children).replace(/\n$/, '');
  const isBlock = Boolean(match) || codeText.includes('\n');

  if (!isBlock) {
    return (
      <code
        className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[13px] text-foreground"
        {...props}
      >
        {children}
      </code>
    );
  }

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border bg-zinc-950 text-zinc-100">
      <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900 px-3.5 py-1.5 text-xs text-zinc-400">
        <span className="font-mono lowercase">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs text-zinc-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-[13px] leading-relaxed">
        <code className={cn('font-mono', className)} {...props}>
          {codeText}
        </code>
      </pre>
    </div>
  );
}

export function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  if (isUser) {
    return (
      <div className="mx-auto flex w-full max-w-3xl justify-end px-4 py-2.5 sm:px-6">
        <div className="flex max-w-[85%] items-start gap-3 sm:max-w-[75%]">
          <div className="rounded-3xl bg-secondary px-4 py-2.5 text-[15px] leading-6 text-secondary-foreground shadow-xs whitespace-pre-wrap break-words">
            {message.content}
          </div>
          <div className="mt-1 hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border bg-card text-muted-foreground sm:flex">
            <User className="h-4 w-4" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group mx-auto flex w-full max-w-3xl gap-3.5 px-4 py-3 sm:px-6">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
        <Sparkles className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="chat-markdown">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              code: CodeBlock,
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>
        <div className="flex items-center gap-2 pt-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCopyMessage}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </Button>
          {message.model ? (
            <span className="text-[11px] text-muted-foreground/70">{message.model}</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="mx-auto flex w-full max-w-3xl gap-3.5 px-4 py-3 sm:px-6">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
        <Sparkles className="h-4 w-4 animate-pulse" />
      </div>
      <div className="flex items-center gap-1.5 pt-2">
        <span className="typing-dot h-2 w-2 rounded-full bg-muted-foreground" />
        <span className="typing-dot h-2 w-2 rounded-full bg-muted-foreground" />
        <span className="typing-dot h-2 w-2 rounded-full bg-muted-foreground" />
        <span className="ml-2 text-xs text-muted-foreground">Gemini is thinking...</span>
      </div>
    </div>
  );
}
