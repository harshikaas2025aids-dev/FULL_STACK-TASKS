import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MAX_MESSAGE_LENGTH } from '@/lib/api';
import { cn } from '@/lib/utils';

export function ChatInput({ onSend, isLoading }) {
  const [value, setValue] = useState('');
  const [validationError, setValidationError] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  const trimmedLength = value.trim().length;
  const rawLength = value.length;
  const isTooLong = rawLength > MAX_MESSAGE_LENGTH;

  const submitMessage = () => {
    if (isLoading) return;

    const trimmed = value.trim();
    if (!trimmed) {
      setValidationError('Please enter a message before sending.');
      return;
    }

    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setValidationError(`Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`);
      return;
    }

    setValidationError('');
    setValue('');
    onSend(trimmed);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submitMessage();
    }
  };

  const handleChange = (event) => {
    const nextValue = event.target.value;
    setValue(nextValue);
    if (validationError && nextValue.trim().length > 0 && nextValue.length <= MAX_MESSAGE_LENGTH) {
      setValidationError('');
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-3 pb-4 pt-2 sm:px-6">
      <div
        className={cn(
          'relative flex flex-col rounded-3xl border bg-card px-4 py-2.5 shadow-sm transition-colors focus-within:border-foreground/30',
          (validationError || isTooLong) && 'border-destructive/70 focus-within:border-destructive'
        )}
      >
        <Textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Message GeminiChat..."
          aria-label="Chat message input"
          disabled={isLoading}
          className="max-h-[180px] min-h-[28px] resize-none border-0 bg-transparent px-0 py-1 text-[15px] leading-6 focus-visible:ring-0"
        />

        <div className="mt-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="hidden sm:inline">Enter to send, Shift+Enter for new line</span>
            {rawLength > MAX_MESSAGE_LENGTH * 0.75 ? (
              <span className={cn(isTooLong && 'font-medium text-destructive')}>
                {rawLength}/{MAX_MESSAGE_LENGTH}
              </span>
            ) : null}
          </div>

          <Button
            type="button"
            size="icon"
            onClick={submitMessage}
            disabled={isLoading || trimmedLength === 0 || isTooLong}
            aria-label="Send message"
            className="h-8 w-8 rounded-full"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowUp className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {validationError ? (
        <p className="mt-1.5 text-center text-xs text-destructive" role="alert">
          {validationError}
        </p>
      ) : (
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          GeminiChat can make mistakes. Verify important information.
        </p>
      )}
    </div>
  );
}
