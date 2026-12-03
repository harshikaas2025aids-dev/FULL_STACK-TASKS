import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Menu,
  Moon,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ChatSidebar } from '@/components/ChatSidebar';
import { ChatMessage, TypingIndicator } from '@/components/ChatMessage';
import { EmptyState } from '@/components/EmptyState';
import { ChatInput } from '@/components/ChatInput';
import { useTheme } from '@/context/ThemeContext';
import { checkBackendHealth, sendChatMessage } from '@/lib/api';

const CONVERSATIONS_KEY = 'geminichat-conversations';

function createEmptyConversation() {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title: 'New chat',
    messages: [],
    updatedAt: Date.now(),
  };
}

function loadInitialConversations() {
  try {
    const raw = window.localStorage.getItem(CONVERSATIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to fresh chat
  }
  return [createEmptyConversation()];
}

function makeTitleFromPrompt(text) {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  return cleaned.length > 36 ? `${cleaned.slice(0, 36)}...` : cleaned;
}

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const [conversations, setConversations] = useState(loadInitialConversations);
  const [activeId, setActiveId] = useState(() => conversations[0].id);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);
  const [healthStatus, setHealthStatus] = useState('offline');
  const [activeModel, setActiveModel] = useState('gemini-2.5-flash');

  const scrollViewportRef = useRef(null);
  const abortControllerRef = useRef(null);

  const activeConversation =
    conversations.find((c) => c.id === activeId) || conversations[0];

  useEffect(() => {
    try {
      window.localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
    } catch {
      // Ignore storage quota issues
    }
  }, [conversations]);

  useEffect(() => {
    let mounted = true;
    checkBackendHealth()
      .then((data) => {
        if (!mounted) return;
        if (data?.model) setActiveModel(data.model);
        setHealthStatus(data?.apiKeyConfigured ? 'online' : 'no-key');
      })
      .catch(() => {
        if (mounted) setHealthStatus('offline');
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const viewport = scrollViewportRef.current;
    if (!viewport) return;
    viewport.scrollTo({
      top: viewport.scrollHeight,
      behavior: 'smooth',
    });
  }, [activeConversation?.messages?.length, isLoading]);

  const handleNewChat = () => {
    if (isLoading && abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
    }
    setErrorInfo(null);
    const emptyExisting = conversations.find((c) => c.messages.length === 0);
    if (emptyExisting) {
      setActiveId(emptyExisting.id);
      return;
    }
    const nextChat = createEmptyConversation();
    setConversations((prev) => [nextChat, ...prev]);
    setActiveId(nextChat.id);
  };

  const handleDeleteConversation = (idToDelete) => {
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== idToDelete);
      if (remaining.length === 0) {
        const fresh = createEmptyConversation();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (idToDelete === activeId) {
        setActiveId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleSendMessage = async (promptText, options = {}) => {
    const targetId = activeConversation.id;
    const isRetry = Boolean(options.isRetry);

    const historySource = isRetry
      ? activeConversation.messages.slice(0, -1)
      : activeConversation.messages;

    const history = historySource.slice(-20).map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    if (!isRetry) {
      const userMessage = {
        id: `${Date.now()}-user`,
        role: 'user',
        content: promptText,
        timestamp: new Date().toISOString(),
      };

      setConversations((prev) =>
        prev.map((chat) =>
          chat.id === targetId
            ? {
                ...chat,
                title:
                  chat.messages.length === 0 ? makeTitleFromPrompt(promptText) : chat.title,
                messages: [...chat.messages, userMessage],
                updatedAt: Date.now(),
              }
            : chat
        )
      );
    }

    setErrorInfo(null);
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const data = await sendChatMessage({
        message: promptText,
        history,
        signal: controller.signal,
      });

      const assistantMessage = {
        id: `${Date.now()}-assistant`,
        role: 'assistant',
        content: data.reply,
        model: data.model || activeModel,
        timestamp: data.timestamp || new Date().toISOString(),
      };

      setHealthStatus('online');
      setConversations((prev) =>
        prev.map((chat) =>
          chat.id === targetId
            ? {
                ...chat,
                messages: [...chat.messages, assistantMessage],
                updatedAt: Date.now(),
              }
            : chat
        )
      );
    } catch (error) {
      if (error.name === 'AbortError') {
        return;
      }
      setErrorInfo({
        message: error.message || 'Failed to get a response from Gemini.',
        lastPrompt: promptText,
        status: error.status,
      });
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleRetry = () => {
    if (!errorInfo?.lastPrompt || isLoading) return;
    handleSendMessage(errorInfo.lastPrompt, { isRetry: true });
  };

  const hasMessages = activeConversation.messages.length > 0;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <ChatSidebar
        conversations={conversations}
        activeId={activeConversation.id}
        onSelectConversation={(id) => {
          setErrorInfo(null);
          setActiveId(id);
        }}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        isOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
        onCollapseDesktop={() => setSidebarOpen(false)}
        healthStatus={healthStatus}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-border/60 px-3 sm:px-4">
          <div className="flex items-center gap-2">
            {!sidebarOpen ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setSidebarOpen(true)}
                    aria-label="Open sidebar"
                    className="hidden h-9 w-9 md:inline-flex"
                  >
                    <PanelLeftOpen className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Open sidebar</TooltipContent>
              </Tooltip>
            ) : null}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="h-9 w-9 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <div className="flex items-center gap-2">
              <span className="font-semibold tracking-tight">GeminiChat</span>
              <Badge variant="secondary" className="hidden font-normal sm:inline-flex">
                <Sparkles className="h-3 w-3 text-emerald-500" />
                {activeModel}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleNewChat}
                  aria-label="Start new chat"
                  className="h-9 w-9 md:hidden"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>New chat</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="h-9 w-9"
                >
                  {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{isDark ? 'Light mode' : 'Dark mode'}</TooltipContent>
            </Tooltip>
          </div>
        </header>

        {/* Chat Thread */}
        <ScrollArea className="flex-1" viewportRef={scrollViewportRef}>
          {hasMessages ? (
            <div className="py-4">
              {activeConversation.messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isLoading ? <TypingIndicator /> : null}
            </div>
          ) : (
            <EmptyState onSelectPrompt={(prompt) => handleSendMessage(prompt)} />
          )}
        </ScrollArea>

        {/* Dismissible Error Banner */}
        {errorInfo ? (
          <div className="mx-auto w-full max-w-3xl px-3 pt-2 sm:px-6">
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span className="truncate sm:whitespace-normal">{errorInfo.message}</span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleRetry}
                  className="h-7 px-2 text-xs text-destructive hover:bg-destructive/15 hover:text-destructive"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retry</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setErrorInfo(null)}
                  aria-label="Dismiss error"
                  className="h-7 w-7 text-destructive hover:bg-destructive/15 hover:text-destructive"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Bottom Composer */}
        <ChatInput onSend={(text) => handleSendMessage(text)} isLoading={isLoading} />
      </div>
    </div>
  );
}
