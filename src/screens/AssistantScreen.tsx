import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Send,
  Mic,
  History,
  Plus,
  Trash2,
  Search,
  MessageSquare,
  Clock,
  CheckCheck,
  X,
} from 'lucide-react';
import {
  AvatarAppearance,
  AvatarExpressionState,
  AvatarStudioConfig,
  ChatMessage,
  Theme,
} from '../types';
import {
  CEASER_ASSISTANT_THINKING,
  generateCeaserDemoReply,
} from '../data/ceaserPersonality';
import { getCharacterDef } from '../data/avatarStudioCatalog';
import { AvatarCompanionStage } from '../components/AvatarCompanionStage';
import { useGlobalAvatar } from '../context/AvatarContext';
import {
  appendConversationMessage,
  createUserConversation,
  deleteUserConversation,
  loadUserConversationsWithMessages,
} from '../services/supabase';

export interface ChatThread {
  id: string;
  title: string;
  timestamp: number;
  dateCategory: 'Today' | 'Yesterday' | 'Previous 7 Days' | 'Older';
  messages: ChatMessage[];
  persisted?: boolean;
}

const CHAT_THREADS_STORAGE_KEY = 'ceaser_nix_chat_threads_v1';

function resolveDateCategory(ts: number): ChatThread['dateCategory'] {
  const diffDays = (Date.now() - ts) / (1000 * 60 * 60 * 24);
  if (diffDays < 1) return 'Today';
  if (diffDays < 2) return 'Yesterday';
  if (diffDays < 7) return 'Previous 7 Days';
  return 'Older';
}

interface AssistantScreenProps {
  theme: Theme;
  onBack: () => void;
  onOpenCapture: () => void;
  onOpenTranslate: () => void;
  batteryLevel?: number;
  companionName?: string;
  avatarAppearance?: AvatarAppearance;
  avatarStudio?: AvatarStudioConfig;
  authenticatedUserId?: string | null;
  onShowNotice?: (message: string) => void;
}

export const AssistantScreen: React.FC<AssistantScreenProps> = ({
  theme,
  onBack,
  onOpenCapture,
  onOpenTranslate,
  batteryLevel = 92,
  companionName: propCompanionName,
  avatarStudio: propAvatarStudio,
  authenticatedUserId = null,
  onShowNotice,
}) => {
  const isDark = theme === 'dark';
  const {
    avatarStudio: globalAvatarStudio,
    companionName: globalCompanionName,
  } = useGlobalAvatar();
  const avatarStudio = propAvatarStudio || globalAvatarStudio;
  const companionName = propCompanionName || globalCompanionName || 'CEASER';

  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isGreeting, setIsGreeting] = useState(true);
  const [thinkingLabelIndex, setThinkingLabelIndex] = useState(0);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const activeChar = getCharacterDef(avatarStudio?.character);

  const buildInitialGreeting = useCallback(
    () => activeChar.animation.greetingLine,
    [activeChar.animation.greetingLine]
  );

  const createNewThread = useCallback(
    (): ChatThread => ({
      id: `thread-${Date.now()}`,
      title: 'New Conversation',
      timestamp: Date.now(),
      dateCategory: 'Today',
      persisted: false,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'ceaser',
          text: buildInitialGreeting(),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          chips: ['What am I looking at?', 'Battery & Range', 'Take 4K capture'],
        },
      ],
    }),
    [buildInitialGreeting]
  );

  const [threads, setThreads] = useState<ChatThread[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_THREADS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage error
    }
    return [createNewThread()];
  });

  const [activeThreadId, setActiveThreadId] = useState<string>(() => threads[0]?.id || '1');

  // Load real conversations & messages from Supabase when authenticated
  useEffect(() => {
    let cancelled = false;

    if (!authenticatedUserId) {
      return;
    }

    const loadSupabaseThreads = async () => {
      try {
        const rows = await loadUserConversationsWithMessages(authenticatedUserId);
        if (cancelled) return;

        if (rows.length === 0) {
          const draft = createNewThread();
          setThreads([draft]);
          setActiveThreadId(draft.id);
          return;
        }

        const mapped: ChatThread[] = rows.map(({ conversation, messages: msgRows }) => {
          const convTs = new Date(conversation.created_at).getTime() || Date.now();
          const mappedMsgs: ChatMessage[] =
            msgRows.length > 0
              ? msgRows.map((m) => {
                  const meta = (m.metadata || {}) as { chips?: unknown };
                  return {
                    id: m.id,
                    sender: m.role === 'user' ? 'user' : 'ceaser',
                    text: m.content,
                    time: new Date(m.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                    chips: Array.isArray(meta.chips)
                      ? meta.chips.filter((c): c is string => typeof c === 'string')
                      : undefined,
                  };
                })
              : [
                  {
                    id: `greet-${conversation.id}`,
                    sender: 'ceaser',
                    text: buildInitialGreeting(),
                    time: new Date(convTs).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                    chips: ['What am I looking at?', 'Battery & Range', 'Take 4K capture'],
                  },
                ];

          return {
            id: conversation.id,
            title: conversation.title || 'Conversation',
            timestamp: convTs,
            dateCategory: resolveDateCategory(convTs),
            persisted: true,
            messages: mappedMsgs,
          };
        });

        setThreads(mapped);
        setActiveThreadId(mapped[0].id);
      } catch {
        // Keep local fallback if Supabase read fails transiently
      }
    };

    void loadSupabaseThreads();
    return () => {
      cancelled = true;
    };
  }, [authenticatedUserId, buildInitialGreeting, createNewThread]);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) || threads[0] || createNewThread();
  const messages = activeThread.messages;

  // Persist guest threads locally
  useEffect(() => {
    if (authenticatedUserId) return;
    try {
      localStorage.setItem(CHAT_THREADS_STORAGE_KEY, JSON.stringify(threads));
    } catch {
      // Ignore
    }
  }, [threads, authenticatedUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking, activeThreadId]);

  useEffect(() => {
    if (!isThinking) return;
    const id = setInterval(() => {
      setThinkingLabelIndex((prev) => (prev + 1) % CEASER_ASSISTANT_THINKING.length);
    }, 650);
    return () => clearInterval(id);
  }, [isThinking]);

  useEffect(() => {
    setIsGreeting(true);
    const t = setTimeout(() => setIsGreeting(false), 1600);
    return () => clearTimeout(t);
  }, [activeThreadId, avatarStudio?.character]);

  const speakText = (text: string) => {
    setIsSpeaking(true);
    let fallbackTimer: ReturnType<typeof setTimeout> | null = setTimeout(
      () => setIsSpeaking(false),
      2300
    );

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text.replace(/[👋✦•\[\]]/g, ''));
        utterance.pitch = 1.05;
        utterance.rate = 1.0;
        utterance.onend = () => {
          if (fallbackTimer) {
            clearTimeout(fallbackTimer);
            fallbackTimer = null;
          }
          setIsSpeaking(false);
        };
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } catch {
        // Keep timer-driven speaking animation
      }
    }
  };

  const updateThreadMessagesById = (
    targetId: string,
    newMessages: ChatMessage[],
    replacementId?: string,
    persisted?: boolean
  ) => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id === targetId) {
          let title = t.title;
          if (t.title === 'New Conversation' && newMessages.length > 1) {
            const firstUserMsg = newMessages.find((m) => m.sender === 'user');
            if (firstUserMsg) {
              title =
                firstUserMsg.text.length > 32
                  ? `${firstUserMsg.text.slice(0, 32)}...`
                  : firstUserMsg.text;
            }
          }
          return {
            ...t,
            id: replacementId || t.id,
            title,
            timestamp: Date.now(),
            persisted: persisted ?? t.persisted,
            messages: newMessages,
          };
        }
        return t;
      })
    );
    if (replacementId && targetId === activeThreadId) {
      setActiveThreadId(replacementId);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isThinking) return;

    const cleanText = text.trim();
    const targetThreadId = activeThread.id;
    const isAlreadyPersisted = Boolean(activeThread.persisted);

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: cleanText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, userMsg];
    updateThreadMessagesById(targetThreadId, updatedMessages);
    setInputText('');
    setIsThinking(true);
    setThinkingLabelIndex(0);

    let persistedConvId: string | null = isAlreadyPersisted ? targetThreadId : null;
    if (authenticatedUserId) {
      try {
        if (!persistedConvId) {
          const title = cleanText.length > 32 ? `${cleanText.slice(0, 32)}...` : cleanText;
          const conv = await createUserConversation(authenticatedUserId, title);
          persistedConvId = conv.id;
          updateThreadMessagesById(targetThreadId, updatedMessages, conv.id, true);
        }
        await appendConversationMessage(persistedConvId, 'user', cleanText);
      } catch {
        onShowNotice?.('Conversation saved locally; cloud sync is unavailable right now.');
      }
    }

    setTimeout(() => {
      const { reply, chips: actionChips, action } = generateCeaserDemoReply(
        cleanText,
        batteryLevel,
        companionName,
        avatarStudio?.character
      );

      if (action === 'translate') {
        onOpenTranslate();
      } else if (action === 'capture') {
        onOpenCapture();
      }

      const ceaserMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'ceaser',
        text: reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        chips: actionChips,
      };

      const finalMessages = [...updatedMessages, ceaserMsg];
      updateThreadMessagesById(persistedConvId || targetThreadId, finalMessages);
      setIsThinking(false);
      speakText(reply);

      if (authenticatedUserId && persistedConvId) {
        void appendConversationMessage(
          persistedConvId,
          'assistant',
          reply,
          actionChips ? { chips: actionChips } : undefined
        ).catch(() => {});
      }
    }, 850);
  };

  const handleNewChat = () => {
    const newT = createNewThread();
    setThreads((prev) => [newT, ...prev]);
    setActiveThreadId(newT.id);
    setIsHistoryOpen(false);
  };

  const handleDeleteThread = (e: React.MouseEvent, threadId: string) => {
    e.stopPropagation();
    const target = threads.find((t) => t.id === threadId);
    if (authenticatedUserId && target?.persisted) {
      void deleteUserConversation(authenticatedUserId, threadId).catch(() => {
        onShowNotice?.('Could not delete conversation from Supabase.');
      });
    }

    if (threads.length <= 1) {
      handleNewChat();
      return;
    }
    const filtered = threads.filter((t) => t.id !== threadId);
    setThreads(filtered);
    if (activeThreadId === threadId && filtered.length > 0) {
      setActiveThreadId(filtered[0].id);
    }
  };

  const toggleRecording = () => {
    if (isVoiceActive) {
      recognitionRef.current?.stop();
      setIsVoiceActive(false);
      return;
    }

    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setIsVoiceActive(true);
      setTimeout(() => {
        setIsVoiceActive(false);
      }, 2200);
      return;
    }

    try {
      const recognition = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript || '';
        if (transcript) {
          setInputText(transcript);
        }
      };
      recognition.onerror = () => setIsVoiceActive(false);
      recognition.onend = () => setIsVoiceActive(false);
      recognitionRef.current = recognition;
      setIsVoiceActive(true);
      recognition.start();
    } catch {
      setIsVoiceActive(false);
    }
  };

  const filteredThreads = threads.filter(
    (t) =>
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.messages.some((m) => m.text.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const liveExpression: AvatarExpressionState = isVoiceActive
    ? 'listening'
    : isThinking
    ? 'thinking'
    : isSpeaking
    ? 'speaking'
    : isGreeting
    ? 'greeting'
    : 'idle';

  const latestAssistantMsgId = [...messages]
    .reverse()
    .find((m) => m.sender === 'ceaser')?.id;

  const renderChatAvatar = (expr: AvatarExpressionState = 'idle') => (
    <div
      className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center overflow-hidden border shadow-xs ${
        isDark
          ? 'bg-[#1a1030] border-purple-500/35 shadow-[0_2px_10px_rgba(168,85,247,0.25)]'
          : 'bg-white/95 border-white shadow-[0_4px_12px_rgba(124,58,237,0.14)]'
      }`}
    >
      <AvatarCompanionStage
        theme={theme}
        config={avatarStudio}
        size="chat"
        animateFloat
        expression={expr}
      />
    </div>
  );

  return (
    <div className="flex-1 flex flex-col justify-between px-5 pt-0.5 pb-3 select-none relative overflow-hidden min-h-0">
      {/* Top Header */}
      <div className="relative z-20 flex items-center justify-between py-1.5 shrink-0">
        <button
          type="button"
          onClick={onBack}
          className={`p-2 rounded-full transition-colors active:scale-95 min-w-[40px] min-h-[40px] flex items-center justify-center ${
            isDark ? 'text-white hover:bg-white/10' : 'text-neutral-800 hover:bg-white/70'
          }`}
          aria-label="Back to Home"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
        </button>

        <div className="flex items-center space-x-2">
          <h2
            className={`text-[15.5px] font-bold tracking-tight font-['Space_Grotesk'] ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}
          >
            Assistant
          </h2>
          <span
            className={`inline-flex items-center text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
              isDark
                ? 'bg-purple-500/15 border-purple-500/30 text-purple-200'
                : 'bg-white/85 border-purple-200/80 text-purple-600 shadow-2xs'
            }`}
          >
            {authenticatedUserId ? 'Cloud Sync' : 'Guest Mode'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsHistoryOpen(true)}
          className={`p-2 rounded-full transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center active:scale-95 ${
            isDark ? 'text-purple-300 hover:bg-white/10' : 'text-purple-600 hover:bg-white/70'
          }`}
          title="Chat History"
          aria-label="Open Chat History"
        >
          <History className="w-4.5 h-4.5 stroke-[2]" />
        </button>
      </div>

      {/* Scrollable Message Bubbles */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto no-scrollbar py-2.5 space-y-3.5">
        {messages.map((msg) => {
          const isCeaser = msg.sender === 'ceaser';
          const msgAvatarExpression =
            isCeaser && msg.id === latestAssistantMsgId ? liveExpression : 'idle';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isCeaser ? 'items-start' : 'items-end'}`}
            >
              <div
                className={`flex items-start gap-2.5 max-w-full ${
                  isCeaser ? 'flex-row' : 'flex-row-reverse'
                }`}
              >
                {isCeaser && renderChatAvatar(msgAvatarExpression)}

                <div
                  className={`max-w-[78%] px-3.5 py-2.5 rounded-[18px] text-[13px] leading-[1.45] backdrop-blur-md ${
                    isCeaser
                      ? isDark
                        ? 'bg-[#1b122e]/90 text-purple-50 border border-purple-500/25 rounded-tl-[6px] shadow-[0_4px_14px_rgba(0,0,0,0.3)]'
                        : 'bg-white/88 text-neutral-900 border border-white/95 rounded-tl-[6px] shadow-[0_6px_18px_rgba(124,58,237,0.07)]'
                      : 'bg-gradient-to-br from-[#7c3aed] to-[#9333ea] text-white rounded-tr-[6px] shadow-[0_8px_20px_rgba(124,58,237,0.28)]'
                  }`}
                >
                  <p className="whitespace-pre-line font-medium">{msg.text}</p>
                  <div
                    className={`flex items-center justify-end space-x-1 text-[9.5px] mt-1 tabular-nums ${
                      isCeaser
                        ? isDark
                          ? 'text-purple-300/60'
                          : 'text-[#7c7296]'
                        : 'text-purple-100/85'
                    }`}
                  >
                    <span>{msg.time}</span>
                    {!isCeaser && <CheckCheck className="w-3 h-3 text-purple-100/90" />}
                  </div>
                </div>
              </div>

              {isCeaser && msg.chips && (
                <div className="flex flex-wrap gap-2 mt-2.5 pl-0.5">
                  {msg.chips.map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => void handleSendMessage(chip)}
                      className={`text-[11px] px-3.5 py-1.5 rounded-full font-medium transition-all active:scale-95 ${
                        isDark
                          ? 'bg-purple-950/60 text-purple-200 border border-purple-500/30 hover:bg-purple-900/80'
                          : 'bg-white/90 text-[#6d28d9] border border-white hover:bg-white shadow-[0_4px_12px_rgba(124,58,237,0.06)]'
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {isThinking && (
          <div className="flex items-start gap-2.5">
            {renderChatAvatar('thinking')}
            <div
              className={`px-3.5 py-2.5 rounded-[18px] rounded-tl-[6px] text-xs backdrop-blur-md flex items-center space-x-2.5 ${
                isDark
                  ? 'bg-[#1b122e]/90 text-purple-200 border border-purple-500/25 shadow-[0_4px_14px_rgba(0,0,0,0.3)]'
                  : 'bg-white/90 text-purple-900 border border-white/95 shadow-[0_6px_18px_rgba(124,58,237,0.07)]'
              }`}
            >
              <span className="inline-flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce"
                  style={{ animationDelay: '150ms' }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce"
                  style={{ animationDelay: '300ms' }}
                />
              </span>
              <span className="text-[11px] font-medium opacity-80">
                {activeChar.animation.thinkingLine || CEASER_ASSISTANT_THINKING[thinkingLabelIndex]}
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Bar */}
      <div className="relative z-10 shrink-0 pt-2 pb-1">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSendMessage();
          }}
          className={`flex items-center h-[46px] pl-4 pr-2 rounded-full border transition-all ${
            isDark
              ? 'bg-[#150f24]/92 border-purple-500/30 text-white focus-within:border-purple-400 shadow-lg'
              : 'bg-white/94 border-white text-neutral-900 focus-within:border-purple-400 shadow-[0_6px_20px_rgba(124,58,237,0.08)]'
          }`}
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isVoiceActive ? `Listening for ${companionName}...` : 'Type a message...'}
            className="flex-1 min-w-0 bg-transparent text-[13px] focus:outline-hidden placeholder:text-[#867ca1]"
          />
          <button
            type="button"
            onClick={toggleRecording}
            title={isVoiceActive ? 'Stop listening' : 'Voice input'}
            aria-label={isVoiceActive ? 'Stop listening' : 'Start voice input'}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all mr-0.5 ${
              isVoiceActive
                ? 'bg-purple-600/20 text-purple-600 ring-1 ring-purple-500/60 animate-pulse'
                : isDark
                ? 'text-neutral-400 hover:text-purple-300 hover:bg-white/5'
                : 'text-[#6e6488] hover:text-purple-700 hover:bg-purple-50'
            }`}
          >
            <Mic className="w-[17px] h-[17px]" />
          </button>
          <button
            type="submit"
            disabled={!inputText.trim() || isThinking}
            aria-label="Send message"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
              inputText.trim() && !isThinking
                ? 'bg-gradient-to-tr from-violet-600 to-purple-500 text-white shadow-md shadow-purple-600/35 active:scale-90'
                : isDark
                ? 'text-neutral-400 opacity-50 cursor-not-allowed'
                : 'text-[#7c7296] opacity-75 cursor-not-allowed'
            }`}
          >
            <Send className="w-[16px] h-[16px]" />
          </button>
        </form>
      </div>

      {/* Chat History Panel Overlay (Theme-aware) */}
      {isHistoryOpen && (
        <div
          className={`absolute inset-0 z-50 backdrop-blur-2xl flex flex-col p-5 animate-screen-enter ${
            isDark
              ? 'bg-[#090412]/95 text-white'
              : 'bg-[#f6effc]/96 text-neutral-900'
          }`}
        >
          <div
            className={`flex items-center justify-between pb-3 border-b ${
              isDark ? 'border-purple-500/20' : 'border-purple-200/70'
            }`}
          >
            <div className="flex items-center space-x-2">
              <History className="w-5 h-5 text-purple-500" />
              <h3 className="font-bold font-['Space_Grotesk'] text-base">Chat History</h3>
            </div>
            <button
              type="button"
              onClick={() => setIsHistoryOpen(false)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-white hover:bg-purple-50 text-neutral-700 shadow-xs'
              }`}
              aria-label="Close Chat History"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 my-3">
            <button
              type="button"
              onClick={handleNewChat}
              className="flex-1 h-11 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 hover:brightness-110 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg shadow-purple-600/30 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>New Conversation</span>
            </button>
          </div>

          {/* Search Bar */}
          <div
            className={`flex items-center h-10 px-3 rounded-xl border mb-3 ${
              isDark
                ? 'bg-white/5 border-white/10 text-white'
                : 'bg-white/90 border-purple-200/80 text-neutral-900 shadow-2xs'
            }`}
          >
            <Search className="w-4 h-4 text-purple-500 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-transparent text-xs focus:outline-hidden placeholder:text-neutral-400"
            />
          </div>

          {/* Threads List */}
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5 pb-4">
            {filteredThreads.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <MessageSquare className="w-10 h-10 text-purple-400/50 mb-2" />
                <p className="text-xs font-semibold">No conversations found</p>
                <p className={`text-[11px] mt-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                  Start a new chat to begin speaking with {companionName}
                </p>
              </div>
            ) : (
              filteredThreads.map((thread) => {
                const isActive = thread.id === activeThreadId;
                const lastMsg = thread.messages[thread.messages.length - 1];
                return (
                  <div
                    key={thread.id}
                    onClick={() => {
                      setActiveThreadId(thread.id);
                      setIsHistoryOpen(false);
                    }}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                      isActive
                        ? isDark
                          ? 'bg-purple-600/25 border-purple-400 shadow-md text-white'
                          : 'bg-purple-100/90 border-purple-400 shadow-xs text-purple-950'
                        : isDark
                        ? 'bg-white/5 border-white/10 hover:bg-white/10 text-neutral-300'
                        : 'bg-white/85 border-purple-100 hover:bg-white text-neutral-700 shadow-2xs'
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-3">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-xs font-bold font-['Space_Grotesk'] truncate">
                          {thread.title}
                        </h4>
                        <span
                          className={`text-[10px] font-mono tabular-nums flex items-center space-x-1 shrink-0 ml-2 ${
                            isDark ? 'text-neutral-400' : 'text-neutral-500'
                          }`}
                        >
                          <Clock className="w-2.5 h-2.5" />
                          <span>
                            {new Date(thread.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </span>
                      </div>
                      <p
                        className={`text-[11px] truncate ${
                          isDark ? 'text-neutral-400' : 'text-neutral-500'
                        }`}
                      >
                        {lastMsg ? lastMsg.text : 'No messages yet'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleDeleteThread(e, thread.id)}
                      className={`p-2 rounded-xl transition-colors shrink-0 ${
                        isDark
                          ? 'bg-white/5 hover:bg-red-500/20 text-neutral-400 hover:text-red-400'
                          : 'bg-purple-50 hover:bg-red-50 text-neutral-500 hover:text-red-600'
                      }`}
                      title="Delete conversation"
                      aria-label="Delete conversation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
