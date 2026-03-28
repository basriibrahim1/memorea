'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Sparkles, Bot, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useParams } from 'next/navigation';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const QUICK_QUESTIONS_EN = [
  "How do I access my templates?",
  "What payment methods do you accept?",
  "Can I get a refund?",
  "How do I contact support?",
];

const QUICK_QUESTIONS_ID = [
  "Cara akses template saya?",
  "Metode pembayaran apa yang diterima?",
  "Bisa minta refund?",
  "Cara hubungi support?",
];

const AI_RESPONSES_EN: Record<string, string> = {
  'access': "To access your templates:\n1. Go to your Dashboard\n2. Find your order in Purchase History\n3. Click 'Access' button next to any template\n4. Or click 'Access All Templates' to view all at once\n\nAll templates open directly in Canva!",
  
  'payment': "We accept various payment methods:\n• Credit/Debit Cards (Visa, Mastercard, Amex)\n• PayPal\n• Digital Wallets\n\nAll transactions are secure and encrypted. Prices are shown in your local currency (IDR/USD).",
  
  'refund': "Our refund policy:\n• Refunds available within 7 days of purchase\n• Templates must not have been downloaded\n• Contact support with your order number\n• Refunds processed within 3-5 business days\n\nNote: Due to the digital nature of our products, we encourage reviewing product details before purchasing.",
  
  'support': "You can reach our support team:\n📧 Email: support@memorea.com\n💬 Live Chat: Click this button!\n📱 Social: @memorea on Twitter/Instagram\n\nResponse time:\n• Live Chat: Instant\n• Email: Within 24 hours\n• Social: Within 48 hours",
  
  'template': "Our templates are:\n✅ Fully editable in Canva\n✅ Commercial use allowed\n✅ Instant digital download\n✅ Lifetime access\n✅ Regular updates\n\nCategories: Social Media, Resumes, Presentations, Marketing materials",
  
  'download': "After purchase:\n1. Go to Dashboard → Purchase History\n2. Click 'Access' on any template\n3. Template opens in Canva\n4. Click 'File' → 'Download' to save\n\nSupported formats: PDF, PNG, JPG, PPTX",
  
  'default': "Thanks for your message! Here's what I can help you with:\n\n📦 **Orders & Access**\n- View purchase history\n- Access your templates\n- Download instructions\n\n💳 **Payments**\n- Payment methods\n- Refund policy\n- Pricing info\n\n📞 **Support**\n- Contact options\n- Response times\n- FAQ\n\nWhat would you like to know more about?",
};

const AI_RESPONSES_ID: Record<string, string> = {
  'access': "Cara akses template Anda:\n1. Buka Dashboard\n2. Cari pesanan di Riwayat Pembelian\n3. Klik tombol 'Access' di samping template\n4. Atau klik 'Access All Templates' untuk lihat semua\n\nSemua template terbuka langsung di Canva!",
  
  'payment': "Kami menerima berbagai metode pembayaran:\n• Kartu Kredit/Debit (Visa, Mastercard, Amex)\n• PayPal\n• Dompet Digital\n\nSemua transaksi aman dan terenkripsi. Harga ditampilkan dalam mata uang lokal Anda (IDR/USD).",
  
  'refund': "Kebijakan refund kami:\n• Refund tersedia dalam 7 hari setelah pembelian\n• Template belum boleh didownload\n• Hubungi support dengan nomor pesanan\n• Refund diproses dalam 3-5 hari kerja\n\nCatatan: Karena sifat produk digital, kami sarankan membaca detail produk sebelum membeli.",
  
  'support': "Anda bisa hubungi tim support kami:\n📧 Email: support@memorea.com\n💬 Live Chat: Klik tombol ini!\n📱 Sosmed: @memorea di Twitter/Instagram\n\nWaktu respons:\n• Live Chat: Instan\n• Email: Dalam 24 jam\n• Sosmed: Dalam 48 jam",
  
  'template': "Template kami:\n✅ Fully editable di Canva\n✅ Boleh untuk komersial\n✅ Download digital instan\n✅ Akses seumur hidup\n✅ Update berkala\n\nKategori: Media Sosial, Resume, Presentasi, Materi Marketing",
  
  'download': "Setelah pembelian:\n1. Buka Dashboard → Riwayat Pembelian\n2. Klik 'Access' pada template\n3. Template terbuka di Canva\n4. Klik 'File' → 'Download' untuk menyimpan\n\nFormat yang didukung: PDF, PNG, JPG, PPTX",
  
  'default': "Terima kasih atas pesan Anda! Ini yang bisa saya bantu:\n\n📦 **Pesanan & Akses**\n- Lihat riwayat pembelian\n- Akses template Anda\n- Instruksi download\n\n💳 **Pembayaran**\n- Metode pembayaran\n- Kebijakan refund\n- Info harga\n\n📞 **Support**\n- Opsi kontak\n- Waktu respons\n- FAQ\n\nApa yang ingin Anda ketahui lebih lanjut?",
};

function generateAIResponse(message: string, locale: string): string {
  const lowerMessage = message.toLowerCase();
  const responses = locale === 'id' ? AI_RESPONSES_ID : AI_RESPONSES_EN;
  
  if (lowerMessage.includes('access') || lowerMessage.includes('download') || lowerMessage.includes('template') || lowerMessage.includes('akses')) {
    return responses['access'];
  }
  if (lowerMessage.includes('payment') || lowerMessage.includes('pay') || lowerMessage.includes('card') || lowerMessage.includes('paypal') || lowerMessage.includes('pembayaran') || lowerMessage.includes('bayar')) {
    return responses['payment'];
  }
  if (lowerMessage.includes('refund') || lowerMessage.includes('return') || lowerMessage.includes('money back') || lowerMessage.includes('uang kembali')) {
    return responses['refund'];
  }
  if (lowerMessage.includes('support') || lowerMessage.includes('contact') || lowerMessage.includes('help') || lowerMessage.includes('email') || lowerMessage.includes('bantuan') || lowerMessage.includes('hubungi')) {
    return responses['support'];
  }
  if (lowerMessage.includes('template') || lowerMessage.includes('product') || lowerMessage.includes('category') || lowerMessage.includes('produk') || lowerMessage.includes('kategori')) {
    return responses['template'];
  }
  if (lowerMessage.includes('download') || lowerMessage.includes('save') || lowerMessage.includes('file') || lowerMessage.includes('simpan')) {
    return responses['download'];
  }
  
  return responses['default'];
}

export function AIAgent() {
  const params = useParams();
  const locale = params.locale as string;
  
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: locale === 'id' 
        ? "Halo! Saya asisten Memorea 👋\n\nAda yang bisa saya bantu?" 
        : "Hi! I'm your Memorea assistant 👋\n\nHow can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickQuestions = locale === 'id' ? QUICK_QUESTIONS_ID : QUICK_QUESTIONS_EN;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response delay
    await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1000));

    const aiResponse: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: generateAIResponse(userMessage.content, locale),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, aiResponse]);
    setIsTyping(false);
  };

  const handleQuickQuestion = (question: string) => {
    setInput(question);
    setTimeout(() => handleSend(), 100);
  };

  return (
    <>
      {/* Floating Action Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <Button
              onClick={() => setIsOpen(true)}
              className="h-14 w-14 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 hover:from-violet-700 hover:via-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transition-all duration-300"
              size="icon"
            >
              <MessageCircle className="h-6 w-6" />
            </Button>
            
            {/* Notification Badge */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute -top-1 -right-1"
            >
              <div className="h-4 w-4 rounded-full bg-red-500 border-2 border-white" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />

            {/* Chat Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-6 right-6 z-50 w-[90vw] max-w-md"
            >
              <Card className="overflow-hidden shadow-2xl border-0 bg-background/95 backdrop-blur-xl">
                {/* Header */}
                <CardHeader className="bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <Bot className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-white">
                            {locale === 'id' ? 'Asisten Memorea' : 'Memorea Assistant'}
                          </h3>
                          <Badge variant="secondary" className="bg-white/20 text-white text-xs">
                            <Sparkles className="h-3 w-3 mr-1" />
                            AI
                          </Badge>
                        </div>
                        <p className="text-xs text-white/80">
                          {locale === 'id' ? 'Siap membantu Anda' : 'Always here to help'}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsOpen(false)}
                      className="h-8 w-8 rounded-full hover:bg-white/20 text-white"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>

                {/* Messages */}
                <CardContent className="p-0">
                  <div className="h-[400px] overflow-y-auto p-4 space-y-4 bg-muted/30">
                    {messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex gap-3 ${
                          message.role === 'user' ? 'flex-row-reverse' : ''
                        }`}
                      >
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            message.role === 'user'
                              ? 'bg-gradient-to-r from-violet-600 to-purple-600'
                              : 'bg-gradient-to-r from-pink-600 to-rose-600'
                          }`}
                        >
                          {message.role === 'user' ? (
                            <User className="h-4 w-4 text-white" />
                          ) : (
                            <Bot className="h-4 w-4 text-white" />
                          )}
                        </div>
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                            message.role === 'user'
                              ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-br-md'
                              : 'bg-background border rounded-bl-md'
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          <p
                            className={`text-xs mt-1 ${
                              message.role === 'user'
                                ? 'text-white/70'
                                : 'text-muted-foreground'
                            }`}
                          >
                            {message.timestamp.toLocaleTimeString(locale === 'id' ? 'id-ID' : 'en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </motion.div>
                    ))}

                    {isTyping && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex gap-3"
                      >
                        <div className="h-8 w-8 rounded-full bg-gradient-to-r from-pink-600 to-rose-600 flex items-center justify-center">
                          <Bot className="h-4 w-4 text-white" />
                        </div>
                        <div className="bg-background border rounded-2xl rounded-bl-md px-4 py-3">
                          <div className="flex gap-1">
                            <motion.div
                              animate={{ y: [0, -5, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                              className="h-2 w-2 rounded-full bg-muted-foreground"
                            />
                            <motion.div
                              animate={{ y: [0, -5, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                              className="h-2 w-2 rounded-full bg-muted-foreground"
                            />
                            <motion.div
                              animate={{ y: [0, -5, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
                              className="h-2 w-2 rounded-full bg-muted-foreground"
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>

                  {/* Quick Questions */}
                  {messages.length === 1 && (
                    <div className="px-4 pb-3">
                      <p className="text-xs text-muted-foreground mb-2">
                        {locale === 'id' ? 'Pertanyaan cepat:' : 'Quick questions:'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {quickQuestions.map((question, index) => (
                          <motion.button
                            key={question}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            onClick={() => handleQuickQuestion(question)}
                            className="text-xs px-3 py-1.5 rounded-full bg-secondary hover:bg-primary/10 hover:text-primary transition-colors border"
                          >
                            {question}
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Input */}
                  <div className="border-t p-4 bg-background">
                    <div className="flex gap-2">
                      <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder={locale === 'id' ? 'Tanya saya apa saja...' : 'Ask me anything...'}
                        className="flex-1 rounded-full"
                      />
                      <Button
                        onClick={handleSend}
                        disabled={!input.trim() || isTyping}
                        size="icon"
                        className="rounded-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
