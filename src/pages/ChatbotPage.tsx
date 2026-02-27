import { useState } from "react";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { Send } from "lucide-react";

// services/chatbot_service.ts placeholder
// Connect your custom AI backend here
async function sendMessageToAPI(message: string): Promise<string> {
  // Connect your custom AI backend here
  return "عذراً، المساعد الذكي غير متاح حالياً. سيتم ربطه قريباً.";
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", text: "مرحباً! أنا المساعد الذكي. كيف يمكنني مساعدتك؟", isUser: false },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), text: input, isUser: true };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const reply = await sendMessageToAPI(input);
      setMessages((prev) => [...prev, { id: (Date.now() + 1).toString(), text: reply, isUser: false }]);
    } catch {
      setMessages((prev) => [...prev, { id: (Date.now() + 1).toString(), text: "حدث خطأ. حاول مرة أخرى.", isUser: false }]);
    }
    setLoading(false);
  };

  return (
    <MobileLayout showNav={true}>
      <PageHeader title="المساعد الذكي" />
      <div className="flex-1 flex flex-col" style={{ height: "calc(100vh - 200px)" }}>
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.isUser ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm text-right ${
                m.isUser
                  ? "bg-accent text-accent-foreground rounded-bl-sm"
                  : "bg-card border border-border text-foreground rounded-br-sm"
              }`}>
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-card border border-border px-4 py-3 rounded-2xl rounded-br-sm text-sm text-muted-foreground">
                جاري الكتابة...
              </div>
            </div>
          )}
        </div>

        <div className="px-4 py-3 border-t border-border bg-card">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              className="flex-1 px-4 py-2 rounded-full border border-border bg-background text-sm text-right"
              placeholder="اكتب رسالتك هنا..."
            />
            <button onClick={handleSend} disabled={loading || !input.trim()}
              className="w-10 h-10 bg-accent text-accent-foreground rounded-full flex items-center justify-center disabled:opacity-50">
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
