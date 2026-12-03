import {
  MessageSquare,
  Moon,
  PanelLeftClose,
  Plus,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

export function ChatSidebar({
  conversations,
  activeId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  isOpen,
  onCloseMobile,
  onCollapseDesktop,
  healthStatus,
}) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-200 md:static md:z-auto',
          isOpen ? 'translate-x-0' : '-translate-x-full md:hidden'
        )}
      >
        <div className="flex h-14 items-center justify-between px-3">
          <div className="flex items-center gap-2 px-1">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">GeminiChat</span>
          </div>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onCollapseDesktop}
              className="hidden h-8 w-8 md:inline-flex"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onCloseMobile}
              className="h-8 w-8 md:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="px-3 pb-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="w-full justify-start gap-2 rounded-xl border-sidebar-border bg-transparent hover:bg-sidebar-accent"
          >
            <Plus className="h-4 w-4" />
            <span>New chat</span>
          </Button>
        </div>

        <div className="px-4 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Recent chats
        </div>

        <ScrollArea className="flex-1 px-2">
          <div className="space-y-1 pb-4">
            {conversations.map((chat) => {
              const isActive = chat.id === activeId;
              return (
                <div
                  key={chat.id}
                  className={cn(
                    'group flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm transition-colors',
                    isActive
                      ? 'bg-sidebar-accent font-medium text-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectConversation(chat.id);
                      onCloseMobile();
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                  >
                    <MessageSquare className="h-4 w-4 shrink-0 opacity-70" />
                    <span className="truncate">{chat.title || 'New chat'}</span>
                  </button>

                  {conversations.length > 1 || chat.messages.length > 0 ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteConversation(chat.id);
                      }}
                      aria-label={`Delete ${chat.title || 'chat'}`}
                      className="rounded p-1 text-muted-foreground opacity-100 transition-opacity hover:bg-background/60 hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </ScrollArea>

        <div className="space-y-2 border-t border-sidebar-border p-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-muted-foreground">Backend API</span>
            {healthStatus === 'online' ? (
              <Badge variant="success">Connected</Badge>
            ) : healthStatus === 'no-key' ? (
              <Badge variant="warning">API key needed</Badge>
            ) : (
              <Badge variant="destructive">Offline</Badge>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            onClick={toggleTheme}
            className="w-full justify-between rounded-xl px-3 hover:bg-sidebar-accent"
          >
            <span className="flex items-center gap-2 text-sm">
              {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              <span>{isDark ? 'Dark mode' : 'Light mode'}</span>
            </span>
            <span className="text-xs text-muted-foreground">
              {isDark ? 'On' : 'Off'}
            </span>
          </Button>
        </div>
      </aside>
    </>
  );
}
