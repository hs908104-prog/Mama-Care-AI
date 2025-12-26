import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Send, Bot, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Chat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: `Hello ${user?.firstName || "there"}! I'm your pregnancy assistant. How can I help you today?` }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    // Mock AI response simulation for UI demo purposes
    // In a real app, this would connect to an endpoint
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "That's a great question! While I'm an AI assistant, remember to always consult your doctor for medical advice. Generally, staying hydrated and getting enough rest helps. Would you like some tips on nutrition?"
      }]);
    }, 1500);
  };

  return (
    <div className="max-w-3xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold font-display text-primary">Pregnancy Assistant</h1>
        <p className="text-muted-foreground">Ask me anything about your journey.</p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-border/50 bg-white/50 backdrop-blur-sm shadow-xl">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence>
            {messages.map((m, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div className={`
                  h-8 w-8 rounded-full flex items-center justify-center shrink-0
                  ${m.role === "assistant" ? "bg-primary/20 text-primary" : "bg-secondary text-secondary-foreground"}
                `}>
                  {m.role === "assistant" ? <Bot size={16} /> : <User size={16} />}
                </div>
                <div className={`
                  max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed
                  ${m.role === "assistant" 
                    ? "bg-muted text-foreground rounded-tl-none" 
                    : "bg-primary text-primary-foreground rounded-tr-none"}
                `}>
                  {m.content}
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="flex gap-3"
              >
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <Bot size={16} className="text-primary" />
                </div>
                <div className="bg-muted rounded-2xl rounded-tl-none px-4 py-2 flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce delay-75" />
                  <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce delay-150" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-background border-t">
          <form onSubmit={handleSend} className="flex gap-2">
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="rounded-full bg-muted/30 border-muted-foreground/20 focus:bg-background"
            />
            <Button 
              type="submit" 
              size="icon" 
              className="rounded-full bg-primary hover:bg-primary/90 w-10 h-10 shrink-0"
              disabled={!input.trim() || isTyping}
            >
              <Send size={18} />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
