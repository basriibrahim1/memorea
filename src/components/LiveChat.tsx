'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Headphones, FileText, Clock, CheckCircle, AlertCircle, ChevronLeft, Bell, Reply } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';

interface Message {
  id: string;
  senderRole: 'user' | 'admin';
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface Conversation {
  id: string;
  status: 'open' | 'closed';
  subject: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
  user?: { name: string; email: string };
}

export function LiveChat() {
  const params = useParams();
  const locale = params.locale as string;
  const { data: session, status } = useSession();
  const isAuthenticated = status === 'authenticated';
  const isAdmin = session?.user?.role === 'admin';
  
  const [isOpen, setIsOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [subject, setSubject] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastMessageId, setLastMessageId] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<{ id: string; message: string; sender: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Play notification sound
  const playNotificationSound = () => {
    const audio = new Audio('data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU');
    audio.play().catch(() => {});
  };

  // Request browser notification permission
  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  // Show browser notification
  const showBrowserNotification = (title: string, body: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/favicon.ico',
      });
    }
  };

  const t = {
    title: locale === 'id' ? 'Live Chat' : 'Live Chat',
    subtitle: locale === 'id' ? 'Chat dengan admin' : 'Chat with admin',
    online: locale === 'id' ? 'Online' : 'Online',
    newChat: locale === 'id' ? 'Chat Baru' : 'New Chat',
    subject: locale === 'id' ? 'Subjek' : 'Subject',
    subjectPlaceholder: locale === 'id' ? 'Apa yang bisa kami bantu?' : 'How can we help?',
    messagePlaceholder: locale === 'id' ? 'Ketik pesan...' : 'Type a message...',
    send: locale === 'id' ? 'Kirim' : 'Send',
    noConversations: locale === 'id' ? 'Belum ada percakapan' : 'No conversations yet',
    closed: locale === 'id' ? 'Tertutup' : 'Closed',
    open: locale === 'id' ? 'Terbuka' : 'Open',
    waitingForAdmin: locale === 'id' ? 'Menunggu admin...' : 'Waiting for admin...',
    back: locale === 'id' ? 'Kembali' : 'Back',
    newMessage: locale === 'id' ? 'Pesan Baru' : 'New Message',
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch conversations when chat opens or session changes
  useEffect(() => {
    if (isOpen && isAuthenticated) {
      fetchConversations();
      requestNotificationPermission();
      const interval = setInterval(fetchConversations, 3000);
      return () => clearInterval(interval);
    }
  }, [isOpen, isAuthenticated, activeConversation?.id]);

  // Check for new messages and show notifications
  useEffect(() => {
    if (isAuthenticated && !isOpen) {
      const checkNewMessages = async () => {
        try {
          const res = await fetch('/api/chat');
          if (res.ok) {
            const data = await res.json();
            
            // Count unread conversations
            const unread = data.filter((c: Conversation) => 
              c.status === 'open' && 
              c.messages[0]?.senderRole === 'admin' &&
              !c.messages[0]?.isRead
            ).length;
            setUnreadCount(unread);

            // Check for new messages since last check
            if (lastMessageId) {
              for (const conv of data) {
                if (conv.messages[0]?.id !== lastMessageId && 
                    conv.messages[0]?.senderRole === 'admin' &&
                    conv.messages[0]?.createdAt) {
                  // New message from admin
                  playNotificationSound();
                  showBrowserNotification(
                    t.newMessage,
                    `${conv.subject}: ${conv.messages[0].message.slice(0, 50)}...`
                  );
                  setLastMessageId(conv.messages[0].id);
                  break;
                }
              }
            } else if (data.length > 0 && data[0].messages[0]) {
              setLastMessageId(data[0].messages[0].id);
            }
          }
        } catch (error) {
          console.error('Error checking messages:', error);
        }
      };
      
      const interval = setInterval(checkNewMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, isOpen, lastMessageId]);

  const fetchConversations = async () => {
    if (!isAuthenticated) return;
    
    try {
      const url = activeConversation?.id 
        ? `/api/chat?conversationId=${activeConversation.id}`
        : '/api/chat';
      
      const res = await fetch(url);
      const data = await res.json();
      
      if (res.ok) {
        if (activeConversation?.id && data.messages) {
          setMessages(data.messages);
        } else {
          setConversations(data);
          // Update unread count
          const unread = data.filter((c: Conversation) => 
            c.status === 'open' && 
            c.messages[0]?.senderRole === 'user' &&
            !c.messages[0]?.isRead
          ).length;
          setUnreadCount(unread);
        }
      }
    } catch (error) {
      console.error('Error fetching chat:', error);
    }
  };

  const handleNewChat = async () => {
    if (!input.trim() || !isAuthenticated) return;

    setIsLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          subject: subject || 'Support Request',
        }),
      });

      const data = await res.json();
      
      if (res.ok) {
        setInput('');
        setSubject('');
        setShowNewChat(false);
        fetchConversations();
      }
    } catch (error) {
      console.error('Error creating chat:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !activeConversation || !isAuthenticated) return;

    setIsLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: activeConversation.id,
          message: input,
          replyTo: replyTo?.id || null,
        }),
      });

      const data = await res.json();
      
      if (res.ok) {
        setInput('');
        setReplyTo(null);
        fetchConversations();
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const selectConversation = (conv: Conversation) => {
    setActiveConversation(conv);
    setMessages(conv.messages || []);
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString(locale === 'id' ? 'id-ID' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isAuthenticated) {
    return (
      <>
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="fixed bottom-24 right-6 z-50"
            >
              <Button
                onClick={() => setIsOpen(true)}
                className="h-14 w-14 rounded-full bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 hover:from-blue-700 hover:via-cyan-700 hover:to-teal-700 shadow-lg hover:shadow-xl transition-all duration-300"
                size="icon"
              >
                <Headphones className="h-6 w-6" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsOpen(false)}
                className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="fixed bottom-24 right-6 z-50 w-[90vw] max-w-md"
              >
                <Card className="overflow-hidden shadow-2xl">
                  <CardHeader className="bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                          <Headphones className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">{t.title}</h3>
                          <p className="text-xs text-white/80">{t.subtitle}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8 rounded-full hover:bg-white/20 text-white">
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 text-center">
                    <Headphones className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">
                      {locale === 'id' 
                        ? 'Silakan login untuk menggunakan live chat' 
                        : 'Please sign in to use live chat'}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </>
    );
  }

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-24 right-6 z-50"
          >
            <Button
              onClick={() => setIsOpen(true)}
              className="h-14 w-14 rounded-full bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 hover:from-blue-700 hover:via-cyan-700 hover:to-teal-700 shadow-lg hover:shadow-xl transition-all duration-300 relative"
              size="icon"
            >
              <Headphones className="h-6 w-6" />
              {unreadCount > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1"
                >
                  <div className="h-5 w-5 rounded-full bg-red-500 border-2 border-white flex items-center justify-center">
                    <span className="text-[10px] text-white font-bold">{unreadCount}</span>
                  </div>
                </motion.div>
              )}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-24 right-6 z-50 w-[90vw] max-w-md"
            >
              <Card className="overflow-hidden shadow-2xl border-0 bg-background/95 backdrop-blur-xl h-[500px] flex flex-col">
                <CardHeader className="bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 p-4 flex-shrink-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                        <Headphones className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-white">{t.title}</h3>
                          <Badge variant="secondary" className="bg-green-500 text-white text-xs">
                            {t.online}
                          </Badge>
                        </div>
                        <p className="text-xs text-white/80">{t.subtitle}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8 rounded-full hover:bg-white/20 text-white">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="p-0 flex-1 flex flex-col overflow-hidden">
                  {!activeConversation && !showNewChat ? (
                    <div className="flex-1 overflow-y-auto p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold">{locale === 'id' ? 'Percakapan' : 'Conversations'}</h4>
                        <Button size="sm" onClick={() => setShowNewChat(true)} className="h-8 text-xs">
                          {t.newChat}
                        </Button>
                      </div>

                      {conversations.length === 0 ? (
                        <div className="text-center py-8">
                          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                          <p className="text-muted-foreground">{t.noConversations}</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {conversations.map((conv) => {
                            const lastMsg = conv.messages[0];
                            const isLastMsgFromMe = lastMsg?.senderRole === (isAdmin ? 'admin' : 'user');
                            
                            return (
                              <motion.button
                                key={conv.id}
                                onClick={() => selectConversation(conv)}
                                className="w-full p-3 rounded-lg border hover:bg-accent transition-colors text-left relative"
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-medium text-sm truncate flex-1">{conv.subject}</span>
                                  <Badge variant={conv.status === 'open' ? 'default' : 'secondary'} className="text-xs ml-2">
                                    {conv.status === 'open' ? t.open : t.closed}
                                  </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-muted-foreground truncate flex-1 flex items-center gap-1">
                                    {lastMsg && (
                                      <>
                                        <span className={isLastMsgFromMe ? 'text-primary font-medium' : ''}>
                                          {isLastMsgFromMe 
                                            ? `${locale === 'id' ? 'You' : 'You'}: ` 
                                            : `${lastMsg.senderRole === 'admin' ? '🎧 Admin' : '👤 User'}: `}
                                        </span>
                                        {lastMsg.message.slice(0, 40)}...
                                      </>
                                    )}
                                  </span>
                                  <span className="text-xs text-muted-foreground ml-2">
                                    {formatTime(conv.updatedAt)}
                                  </span>
                                </div>
                                {conv.status === 'open' && lastMsg?.senderRole === (isAdmin ? 'user' : 'admin') && !lastMsg?.isRead && (
                                  <div className="absolute top-2 right-2">
                                    <Bell className="h-4 w-4 text-blue-500 fill-blue-500" />
                                  </div>
                                )}
                              </motion.button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : showNewChat ? (
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => setShowNewChat(false)} className="h-8 w-8">
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <h4 className="font-semibold">{t.newChat}</h4>
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">{t.subject}</label>
                        <Input
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder={t.subjectPlaceholder}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">{locale === 'id' ? 'Pesan' : 'Message'}</label>
                        <textarea
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          placeholder={t.messagePlaceholder}
                          className="w-full min-h-[150px] p-3 rounded-md border bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                      <div className="flex gap-2 pt-4">
                        <Button variant="outline" onClick={() => setShowNewChat(false)} className="flex-1">
                          {locale === 'id' ? 'Batal' : 'Cancel'}
                        </Button>
                        <Button onClick={handleNewChat} disabled={isLoading || !input.trim()} className="flex-1">
                          {isLoading ? (locale === 'id' ? 'Mengirim...' : 'Sending...') : t.send}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Chat Header with Back Button */}
                      <div className="flex items-center gap-2 p-3 border-b bg-muted/30">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setActiveConversation(null);
                            setMessages([]);
                          }}
                          className="h-8 w-8"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm">{activeConversation?.subject}</h4>
                          <p className="text-xs text-muted-foreground">
                            {activeConversation?.status === 'open' ? '🟢 Open' : '⚪ Closed'}
                          </p>
                        </div>
                        {/* Close Chat Button - Admin Only */}
                        {isAdmin && activeConversation?.status === 'open' && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={async () => {
                              try {
                                await fetch('/api/chat', {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    conversationId: activeConversation.id,
                                    status: 'closed',
                                  }),
                                });
                                // Update local state immediately
                                setActiveConversation({ ...activeConversation, status: 'closed' });
                                // Refresh conversations list
                                fetchConversations();
                              } catch (error) {
                                console.error('Error closing chat:', error);
                              }
                            }}
                            className="h-8 text-xs"
                          >
                            {locale === 'id' ? 'Tutup' : 'Close'}
                          </Button>
                        )}
                        {/* Reopen Chat Button - Admin Only */}
                        {isAdmin && activeConversation?.status === 'closed' && (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={async () => {
                              try {
                                await fetch('/api/chat', {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    conversationId: activeConversation.id,
                                    status: 'open',
                                  }),
                                });
                                // Update local state immediately
                                setActiveConversation({ ...activeConversation, status: 'open' });
                                // Refresh conversations list
                                fetchConversations();
                              } catch (error) {
                                console.error('Error reopening chat:', error);
                              }
                            }}
                            className="h-8 text-xs"
                          >
                            {locale === 'id' ? 'Buka' : 'Reopen'}
                          </Button>
                        )}
                      </div>

                      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30">
                        {messages.map((msg) => {
                          // Messages from ME (current user) on RIGHT
                          // Messages from OTHERS on LEFT
                          const isMyMessage = msg.senderRole === (isAdmin ? 'admin' : 'user');
                          
                          return (
                          <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex gap-2 ${
                              // MY messages on RIGHT, OTHERS messages on LEFT
                              isMyMessage ? 'flex-row-reverse' : 'flex-row'
                            }`}
                          >
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                              isMyMessage
                                ? 'bg-gradient-to-r from-violet-600 to-purple-600' 
                                : 'bg-gradient-to-r from-blue-600 to-cyan-600'
                            }`}>
                              {isMyMessage ? (
                                <span className="text-white text-xs font-bold">{session?.user?.name?.[0] || 'U'}</span>
                              ) : (
                                <Headphones className="h-4 w-4 text-white" />
                              )}
                            </div>
                            <div className="max-w-[75%]">
                              {/* Message bubble */}
                              <div className={`rounded-2xl px-4 py-2.5 ${
                                isMyMessage
                                  ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-br-md'
                                  : 'bg-background border rounded-bl-md'
                              }`}>
                                {/* Reply indicator */}
                                {(msg as any).replyToMessage && (
                                  <div className={`mb-2 p-2 rounded text-xs border-l-2 ${
                                    isMyMessage
                                      ? 'bg-white/20 border-white/50'
                                      : 'bg-muted border-primary'
                                  }`}>
                                    <p className="font-semibold text-[10px] mb-0.5 flex items-center gap-1">
                                      <span>{locale === 'id' ? '↩️' : '↩️'}</span>
                                      <span>
                                        {locale === 'id' ? 'Balasan' : 'Reply'}
                                      </span>
                                      <span>
                                        {(msg as any).replyToMessage.senderRole === (isAdmin ? 'admin' : 'user')
                                          ? ` ${locale === 'id' ? 'dari' : 'to'} You`
                                          : ` ${locale === 'id' ? 'dari' : 'to'} ${(msg as any).replyToMessage.senderRole === 'admin' ? 'Admin' : 'User'}`
                                        }
                                      </span>
                                    </p>
                                    <p className="truncate opacity-70">
                                      {(msg as any).replyToMessage.message.slice(0, 50)}
                                    </p>
                                  </div>
                                )}
                                <p className="text-sm">{msg.message}</p>
                                <div className="flex items-center justify-between mt-1">
                                  <p className={`text-xs ${
                                    isMyMessage ? 'text-white/70' : 'text-muted-foreground'
                                  }`}>
                                    {formatTime(msg.createdAt)}
                                  </p>
                                  <div className="flex items-center gap-2">
                                    {isMyMessage && msg.isRead && (
                                      <CheckCircle className="h-3 w-3 text-white/70" />
                                    )}
                                    {/* Reply button - visible on hover */}
                                    <button
                                      onClick={() => setReplyTo({ id: msg.id, message: msg.message, sender: msg.senderRole })}
                                      className={`text-[10px] opacity-0 hover:opacity-100 transition-opacity ${
                                        isMyMessage ? 'text-white/70 hover:text-white' : 'text-muted-foreground hover:text-primary'
                                      }`}
                                    >
                                      {locale === 'id' ? 'Balas' : 'Reply'}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        );
                        })}

                        {activeConversation?.status === 'open' && 
                         messages.length > 0 && 
                         messages[messages.length - 1]?.senderRole === 'user' &&
                         !isAdmin && (
                          <div className="text-center text-xs text-muted-foreground py-2">
                            <Clock className="h-3 w-3 inline mr-1" />
                            {t.waitingForAdmin}
                          </div>
                        )}
                        
                        <div ref={messagesEndRef} />
                      </div>

                      {activeConversation?.status === 'open' ? (
                        <div className="border-t p-3 bg-background flex-shrink-0">
                          {/* Reply preview */}
                          {replyTo && (
                            <div className="mb-2 p-2 rounded bg-muted border-l-2 border-primary">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                  <p className="text-[10px] font-semibold mb-0.5">
                                    {locale === 'id' ? '↩️ Membalas' : '↩️ Replying to'} {replyTo.sender === (isAdmin ? 'admin' : 'user') ? 'You' : (replyTo.sender === 'admin' ? 'Admin' : 'User')}:
                                  </p>
                                  <p className="text-xs text-muted-foreground truncate">
                                    {replyTo.message.slice(0, 80)}
                                  </p>
                                </div>
                                <button
                                  onClick={() => setReplyTo(null)}
                                  className="text-muted-foreground hover:text-destructive"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          )}
                          <div className="flex gap-2">
                            <Input
                              value={input}
                              onChange={(e) => setInput(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                              placeholder={replyTo ? `${locale === 'id' ? 'Balas...' : 'Reply...'}` : t.messagePlaceholder}
                              className="flex-1 rounded-full"
                              disabled={isLoading}
                            />
                            <Button
                              onClick={handleSendMessage}
                              disabled={!input.trim() || isLoading}
                              size="icon"
                              className="rounded-full bg-gradient-to-r from-blue-600 to-cyan-600"
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-t p-3 bg-muted/50 text-center text-sm text-muted-foreground flex-shrink-0">
                          <AlertCircle className="h-4 w-4 inline mr-1" />
                          {locale === 'id' ? 'Percakapan ini sudah ditutup' : 'This conversation is closed'}
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
