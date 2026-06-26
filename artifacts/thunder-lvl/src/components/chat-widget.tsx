import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, User, Loader2 } from "lucide-react";
import { useGetMyConversation, useGetChatMessages, useSendChatMessage } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetChatMessagesQueryKey } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: number;
  content: string;
  isFromBot: boolean;
  isFromAdmin: boolean;
  createdAt: string;
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: conversation } = useGetMyConversation();
  const { data: messages = [] } = useGetChatMessages({
    query: {
      queryKey: getGetChatMessagesQueryKey(),
      refetchInterval: isOpen ? 5000 : false,
    }
  });

  const sendMutation = useSendChatMessage();

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = () => {
    const content = input.trim();
    if (!content || sendMutation.isPending) return;
    setInput("");
    sendMutation.mutate({ data: { content } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetChatMessagesQueryKey() });
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="w-[340px] h-[500px] flex flex-col bg-[#0d0d1a] border border-purple-500/20 rounded-2xl shadow-[0_0_40px_rgba(139,92,246,0.2)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-l from-purple-900/40 to-amber-900/20 border-b border-white/5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-purple-600 to-amber-500 flex items-center justify-center shadow-[0_0_12px_rgba(139,92,246,0.4)]">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-white text-sm">مساعد THUNDER LVL ⚡</p>
                <p className="text-[10px] text-green-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse" />
                  متاح الآن
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-white transition-colors p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
              {messages.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center h-full text-center gap-3"
                >
                  <div className="h-16 w-16 rounded-2xl bg-purple-900/30 flex items-center justify-center">
                    <Bot className="h-8 w-8 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">أهلاً! 👋</p>
                    <p className="text-muted-foreground text-xs mt-1">
                      اسألني عن Valorant، TFT، البوستنج، الأسعار...
                    </p>
                  </div>
                </motion.div>
              )}

              {(messages as ChatMessage[]).map((msg, i) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className={cn(
                    "flex gap-2",
                    msg.isFromBot || msg.isFromAdmin ? "flex-row" : "flex-row-reverse"
                  )}
                >
                  <div
                    className={cn(
                      "h-7 w-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold",
                      msg.isFromBot
                        ? "bg-purple-900/50 text-purple-400"
                        : msg.isFromAdmin
                        ? "bg-amber-900/50 text-amber-400"
                        : "bg-blue-900/50 text-blue-400"
                    )}
                  >
                    {msg.isFromBot ? <Bot className="h-4 w-4" /> : msg.isFromAdmin ? "⚡" : <User className="h-4 w-4" />}
                  </div>
                  <div
                    className={cn(
                      "max-w-[75%] rounded-2xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap",
                      msg.isFromBot
                        ? "bg-purple-900/30 text-white border border-purple-500/10 rounded-tr-sm"
                        : msg.isFromAdmin
                        ? "bg-amber-900/30 text-amber-100 border border-amber-500/20 rounded-tr-sm"
                        : "bg-blue-600/20 text-white border border-blue-500/10 rounded-tl-sm"
                    )}
                  >
                    {msg.isFromAdmin && (
                      <p className="text-amber-400 font-bold text-[10px] mb-1">⚡ فريق THUNDER LVL</p>
                    )}
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {sendMutation.isPending && (
                <div className="flex gap-2">
                  <div className="h-7 w-7 rounded-full bg-purple-900/50 text-purple-400 flex items-center justify-center">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="bg-purple-900/30 border border-purple-500/10 rounded-2xl rounded-tr-sm px-4 py-3 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:0ms]" />
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-white/5 bg-[#0a0a14]">
              <div className="flex gap-2 items-end">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="اكتب رسالتك..."
                  rows={1}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-muted-foreground resize-none outline-none focus:border-purple-500/50 transition-colors"
                  style={{ minHeight: "36px", maxHeight: "80px" }}
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || sendMutation.isPending}
                  className="h-9 w-9 rounded-xl bg-gradient-to-br from-purple-600 to-amber-500 flex items-center justify-center text-white shadow-[0_0_12px_rgba(139,92,246,0.3)] disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-[0_0_20px_rgba(139,92,246,0.5)] transition-shadow flex-shrink-0"
                >
                  {sendMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" style={{ transform: "scaleX(-1)" }} />
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="h-14 w-14 rounded-2xl bg-gradient-to-br from-purple-600 to-amber-500 flex items-center justify-center text-white shadow-[0_0_30px_rgba(139,92,246,0.4)] hover:shadow-[0_0_40px_rgba(139,92,246,0.6)] transition-shadow relative"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="h-6 w-6" />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <MessageCircle className="h-6 w-6" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* unread pulse */}
        {!isOpen && (messages as ChatMessage[]).some(m => m.isFromAdmin) && (
          <span className="absolute -top-1 -right-1 h-3 w-3 bg-amber-400 rounded-full animate-pulse border-2 border-[#08080f]" />
        )}
      </motion.button>
    </div>
  );
}
