import { useState } from "react";
import { useLogin } from "@/hooks/use-auth";
import { Heart, LockOpen } from "lucide-react";
import { motion } from "framer-motion";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const loginMutation = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass w-full max-w-md p-8 rounded-2xl text-center"
      >
        <motion.div 
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="inline-block mb-6"
        >
          <Heart size={60} className="text-gold fill-gold drop-shadow-lg" />
        </motion.div>
        
        <h1 className="text-4xl font-bold text-gold mb-2 text-shadow">Secret World 💙💛</h1>
        <p className="text-white/80 mb-8 text-lg">Enter our private space</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="text-left">
            <label className="block text-gold mb-2 font-semibold ml-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-4 rounded-xl bg-white/90 border-2 border-transparent focus:border-gold outline-none transition-all text-blue-900 placeholder:text-blue-900/50"
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="text-left">
            <label className="block text-gold mb-2 font-semibold ml-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 rounded-xl bg-white/90 border-2 border-transparent focus:border-gold outline-none transition-all text-blue-900 placeholder:text-blue-900/50"
              placeholder="Enter password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full p-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-300 text-blue-900 font-bold text-lg hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loginMutation.isPending ? (
              "Checking..."
            ) : (
              <>
                <LockOpen size={20} />
                Enter
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
