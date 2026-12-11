import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2, MessageSquare, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { chatApi, getErrorMessage, userApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { RoleBadge, UserAvatar } from '../components/Badges';
import { buildConversationId, formatRelativeTime } from '../utils/formatters';

export default function ChatPage() {
  const { user } = useAuth();
  const { socket, onlineMap } = useSocket() || {};
  const [searchParams, setSearchParams] = useSearchParams();

  const [members, setMembers] = useState([]);
  const [selectedPeerId, setSelectedPeerId] = useState(searchParams.get('user') || '');
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [typingPeer, setTypingPeer] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    userApi
      .getMembers()
      .then((res) => {
        const colleagues = (res.members || []).filter((m) => m._id !== user?._id);
        setMembers(colleagues);
        if (!selectedPeerId && colleagues.length > 0) {
          setSelectedPeerId(colleagues[0]._id);
        }
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load workspace members')));
  }, [user?._id, selectedPeerId]);

  const selectedPeer = useMemo(
    () => members.find((m) => m._id === selectedPeerId) || null,
    [members, selectedPeerId]
  );

  const conversationId = useMemo(() => {
    if (!user?._id || !selectedPeerId) return '';
    return buildConversationId(user._id, selectedPeerId);
  }, [user?._id, selectedPeerId]);

  const loadMessages = useCallback(async () => {
    if (!conversationId) return;
    setLoadingMessages(true);
    try {
      const res = await chatApi.getMessages(conversationId);
      setMessages(res.messages || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load conversation'));
    } finally {
      setLoadingMessages(false);
    }
  }, [conversationId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!socket || !conversationId) return undefined;

    socket.emit('chat:join', { conversationId });

    const onIncomingMessage = (msg) => {
      if (msg.conversationId !== conversationId) return;
      setMessages((prev) => {
        if (prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    };

    const onTyping = ({ conversationId: cid, userId, name, isTyping }) => {
      if (cid !== conversationId || userId === user?._id) return;
      setTypingPeer(isTyping ? name : '');
    };

    socket.on('chat:message', onIncomingMessage);
    socket.on('chat:typing', onTyping);

    return () => {
      socket.off('chat:message', onIncomingMessage);
      socket.off('chat:typing', onTyping);
    };
  }, [socket, conversationId, user?._id]);

  const handleSelectPeer = (peerId) => {
    setSelectedPeerId(peerId);
    setTypingPeer('');
    setSearchParams({ user: peerId });
  };

  const handleDraftChange = (value) => {
    setDraft(value);
    if (socket && conversationId) {
      socket.emit('chat:typing', {
        conversationId,
        isTyping: value.trim().length > 0,
      });
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || !conversationId) return;

    setSending(true);
    try {
      const res = await chatApi.sendMessage(conversationId, content);
      setDraft('');
      if (socket) {
        socket.emit('chat:typing', { conversationId, isTyping: false });
      }
      setMessages((prev) => {
        if (prev.some((m) => m._id === res.messageData._id)) return prev;
        return [...prev, res.messageData];
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to send message'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-[#203E63]">Real-Time Team Chat</h1>
        <p className="text-sm text-slate-500">
          Direct workspace messaging powered by authenticated Socket.IO rooms.
        </p>
      </div>

      <div className="pw-card grid h-[calc(100vh-14rem)] min-h-[500px] grid-cols-1 overflow-hidden md:grid-cols-3">
        {/* Members List */}
        <aside className="border-b border-slate-200 bg-slate-50/60 md:border-b-0 md:border-r">
          <div className="border-b border-slate-200 px-4 py-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Team Members ({members.length})
            </h2>
          </div>

          {members.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              Invite or register additional workspace members to start chatting.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 overflow-y-auto">
              {members.map((member) => {
                const isOnline =
                  onlineMap && member._id in onlineMap ? onlineMap[member._id] : member.isOnline;
                const active = member._id === selectedPeerId;
                return (
                  <li key={member._id}>
                    <button
                      type="button"
                      onClick={() => handleSelectPeer(member._id)}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                        active ? 'bg-[#EBF2FA]' : 'hover:bg-white'
                      }`}
                    >
                      <UserAvatar user={member} size="md" showOnline isOnline={isOnline} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#243447]">
                          {member.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {isOnline ? 'Online' : 'Offline'} &bull; {member.jobTitle}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Conversation Area */}
        <section className="flex flex-col md:col-span-2">
          {!selectedPeer ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <MessageSquare className="h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-600">
                Select a workspace colleague to begin a private conversation.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <UserAvatar
                    user={selectedPeer}
                    size="md"
                    showOnline
                    isOnline={
                      onlineMap && selectedPeer._id in onlineMap
                        ? onlineMap[selectedPeer._id]
                        : selectedPeer.isOnline
                    }
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[#203E63]">{selectedPeer.name}</h3>
                      <RoleBadge role={selectedPeer.role} />
                    </div>
                    <p className="text-xs text-slate-500">
                      {typingPeer ? `${typingPeer} is typing...` : selectedPeer.email}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-[#F4F6FA]/60 p-5">
                {loadingMessages ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading messages...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">
                    No messages yet. Say hello to {selectedPeer.name}!
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine =
                      msg.sender?._id === user?._id || msg.sender === user?._id;
                    return (
                      <div
                        key={msg._id}
                        className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[78%] rounded-2xl px-4 py-2.5 shadow-sm ${
                            isMine
                              ? 'bg-[#203E63] text-white'
                              : 'border border-slate-200 bg-white text-[#243447]'
                          }`}
                        >
                          <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                          <p
                            className={`mt-1 text-[10px] ${
                              isMine ? 'text-slate-300' : 'text-slate-400'
                            }`}
                          >
                            {formatRelativeTime(msg.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={endRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-slate-200 bg-white p-3.5"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => handleDraftChange(e.target.value)}
                  placeholder={`Message ${selectedPeer.name}...`}
                  className="pw-input flex-1"
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  className="pw-btn-primary shrink-0"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Send
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
