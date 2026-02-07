import { useState, useRef, useEffect } from "react";
import { useNotes, useCreateNote } from "@/hooks/use-notes";
import { useMoments, useCreateMoment } from "@/hooks/use-moments";
import { useWishes, useCreateWish, useToggleWish } from "@/hooks/use-wishes";
import { useMessages, useCreateMessage } from "@/hooks/use-messages";
import { LoveCounter } from "@/components/LoveCounter";
import { Navigation } from "@/components/Navigation";
import { SectionCard } from "@/components/SectionCard";
import { Heart, Send, Plus, Check, Star, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("notes");

  return (
    <div className="min-h-screen p-4 pb-20 md:p-8">
      <header className="max-w-5xl mx-auto text-center pt-8 pb-4">
        <motion.h1 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-4xl md:text-5xl font-bold text-gold mb-2 flex items-center justify-center gap-4 text-shadow"
        >
          <Heart className="fill-gold" /> Our Journey 💙💛
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-white/80 text-lg"
        >
          Since October 20, 2024
        </motion.p>
      </header>

      <LoveCounter />
      
      <div className="max-w-5xl mx-auto">
        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
        
        <AnimatePresence mode="wait">
          {activeTab === "notes" && <NotesSection key="notes" />}
          {activeTab === "moments" && <MomentsSection key="moments" />}
          {activeTab === "wishes" && <WishesSection key="wishes" />}
          {activeTab === "chat" && <ChatSection key="chat" />}
        </AnimatePresence>
      </div>
    </div>
  );
}

// === NOTES SECTION ===
function NotesSection() {
  const { data: notes, isLoading } = useNotes();
  const createNote = useCreateNote();
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    createNote.mutate({ content });
    setContent("");
  };

  return (
    <SectionCard className="min-h-[500px]">
      <h2 className="text-2xl font-bold text-gold mb-6 border-b-2 border-gold pb-2 inline-block w-full">
        Private Notes
      </h2>
      
      <div className="space-y-4 mb-8 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        {isLoading ? (
          <div className="text-center py-10"><Loader2 className="animate-spin mx-auto text-gold" size={32} /></div>
        ) : notes?.length === 0 ? (
          <p className="text-center text-gray-500 py-10">No notes yet. Write something sweet!</p>
        ) : (
          notes?.map((note) => (
            <motion.div 
              key={note.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-4 rounded-xl shadow-sm border-r-4 border-purple-400"
            >
              <p className="text-gray-700 whitespace-pre-wrap">{note.content}</p>
              <span className="text-xs text-gray-400 mt-2 block">
                {new Date(note.createdAt!).toLocaleDateString()}
              </span>
            </motion.div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-auto">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a new note..."
          className="w-full p-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none transition-all resize-none h-32"
        />
        <button 
          disabled={createNote.isPending || !content.trim()}
          className="mt-4 bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all disabled:opacity-50"
        >
          <Plus size={20} /> Add Note
        </button>
      </form>
    </SectionCard>
  );
}

// === MOMENTS SECTION ===
function MomentsSection() {
  const { data: moments, isLoading } = useMoments();
  const createMoment = useCreateMoment();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createMoment.mutate({ title, description: desc });
    setTitle("");
    setDesc("");
    setIsOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionCard>
        <div className="flex justify-between items-center mb-6 border-b-2 border-gold pb-2">
          <h2 className="text-2xl font-bold text-gold">Beautiful Moments</h2>
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="bg-pink-400 hover:bg-pink-500 text-white p-2 rounded-lg transition-colors"
          >
            {isOpen ? "Close" : <Plus />}
          </button>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.form
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              onSubmit={handleSubmit}
              className="bg-pink-50 p-6 rounded-xl mb-8 overflow-hidden"
            >
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Moment Title"
                className="w-full p-3 rounded-lg mb-3 border border-pink-200 focus:border-pink-400 outline-none"
              />
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Description..."
                className="w-full p-3 rounded-lg mb-3 border border-pink-200 focus:border-pink-400 outline-none h-24 resize-none"
              />
              <button 
                type="submit"
                disabled={createMoment.isPending}
                className="bg-pink-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-pink-600 transition-colors w-full"
              >
                {createMoment.isPending ? "Saving..." : "Save Moment"}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-full text-center py-10"><Loader2 className="animate-spin mx-auto text-gold" size={32} /></div>
          ) : moments?.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-10">No moments captured yet.</div>
          ) : (
            moments?.map((moment, idx) => (
              <motion.div
                key={moment.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-pink-100 flex flex-col items-center text-center group"
              >
                <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center text-pink-500 mb-4 group-hover:scale-110 transition-transform">
                  <Camera size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{moment.title}</h3>
                <p className="text-gray-600 text-sm">{moment.description}</p>
                <span className="text-xs text-gray-400 mt-4 block">
                  {new Date(moment.createdAt!).toLocaleDateString()}
                </span>
              </motion.div>
            ))
          )}
        </div>
      </SectionCard>
    </div>
  );
}

// === WISHES SECTION ===
function WishesSection() {
  const { data: wishes, isLoading } = useWishes();
  const createWish = useCreateWish();
  const toggleWish = useToggleWish();
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    createWish.mutate({ content, completed: false });
    setContent("");
  };

  return (
    <SectionCard>
      <h2 className="text-2xl font-bold text-gold mb-6 border-b-2 border-gold pb-2">Our Wishes</h2>
      
      <div className="space-y-3 mb-8">
        {isLoading ? (
          <div className="text-center py-10"><Loader2 className="animate-spin mx-auto text-gold" size={32} /></div>
        ) : wishes?.length === 0 ? (
          <p className="text-center text-gray-500 py-10">Make a wish! ✨</p>
        ) : (
          wishes?.map((wish) => (
            <motion.div
              key={wish.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`
                flex items-center gap-4 p-4 rounded-xl border transition-all duration-300
                ${wish.completed ? "bg-green-50 border-green-200 opacity-70" : "bg-white border-gray-100 shadow-sm"}
              `}
            >
              <button
                onClick={() => toggleWish.mutate(wish.id)}
                disabled={toggleWish.isPending}
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all
                  ${wish.completed 
                    ? "bg-green-500 border-green-500 text-white scale-110" 
                    : "bg-white border-gray-300 text-transparent hover:border-gold"
                  }
                `}
              >
                <Check size={16} strokeWidth={4} />
              </button>
              <span className={`text-lg ${wish.completed ? "line-through text-gray-400" : "text-gray-700"}`}>
                {wish.content}
              </span>
              {wish.completed && <Star className="ml-auto text-gold fill-gold animate-pulse" size={20} />}
            </motion.div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="I wish for..."
          className="flex-1 p-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-gold outline-none"
        />
        <button 
          disabled={createWish.isPending || !content.trim()}
          className="bg-gold text-blue-900 px-6 rounded-xl font-bold hover:bg-yellow-400 transition-colors"
        >
          <Plus />
        </button>
      </form>
    </SectionCard>
  );
}

// === CHAT SECTION ===
function ChatSection() {
  const { data: messages, isLoading } = useMessages();
  const createMessage = useCreateMessage();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    createMessage.mutate({ content: input, isMe: true });
    setInput("");
  };

  return (
    <SectionCard className="h-[600px] flex flex-col p-0 overflow-hidden">
      <div className="p-6 border-b border-gray-100 bg-white/50 backdrop-blur-sm">
        <h2 className="text-2xl font-bold text-gold flex items-center gap-2">
          <MessageCircle /> Private Chat
        </h2>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-white/40">
        {isLoading ? (
          <div className="flex justify-center h-full items-center"><Loader2 className="animate-spin text-gold" /></div>
        ) : messages?.length === 0 ? (
          <div className="text-center text-gray-500 mt-20">Start the conversation... 💬</div>
        ) : (
          messages?.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className={`flex ${msg.isMe ? "justify-end" : "justify-start"}`}
            >
              <div 
                className={`
                  max-w-[80%] p-4 rounded-2xl shadow-sm text-sm md:text-base relative
                  ${msg.isMe 
                    ? "bg-gold text-blue-900 rounded-br-none font-medium" 
                    : "bg-[#2a5298] text-white rounded-bl-none"
                  }
                `}
              >
                {msg.content}
                <span className={`text-[10px] block mt-1 opacity-70 ${msg.isMe ? "text-blue-900" : "text-white"}`}>
                  {new Date(msg.createdAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <form onSubmit={handleSend} className="p-4 bg-white/80 border-t border-gray-100 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 p-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-gold outline-none"
        />
        <button 
          type="submit"
          disabled={createMessage.isPending || !input.trim()}
          className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl transition-colors disabled:opacity-50"
        >
          <Send size={20} />
        </button>
      </form>
    </SectionCard>
  );
}
