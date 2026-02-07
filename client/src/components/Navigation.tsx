import { Book, Camera, Star, MessageCircle } from "lucide-react";

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const tabs = [
    { id: "notes", label: "Notes", icon: Book },
    { id: "moments", label: "Moments", icon: Camera },
    { id: "wishes", label: "Wishes", icon: Star },
    { id: "chat", label: "Chat", icon: MessageCircle },
  ];

  return (
    <div className="flex flex-wrap justify-center gap-4 my-8">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300
              ${isActive 
                ? "bg-primary text-blue-900 shadow-lg scale-105" 
                : "glass text-white hover:bg-white/20 hover:-translate-y-1"
              }
            `}
          >
            <Icon size={20} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
