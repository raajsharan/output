import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button, Input, Label, Card } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { Server, ShieldCheck, UserPlus, LogIn } from "lucide-react";
import { motion } from "framer-motion";

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const { login, register } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (isLogin) {
        await login({ email, password });
        toast({ title: "Welcome back!" });
      } else {
        await register({ email, password, name });
        toast({ title: "Account created successfully!" });
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-background">
      {/* Background Image/Gradients */}
      <div className="absolute inset-0 z-0">
        <img src={`${import.meta.env.BASE_URL}images/login-bg.png`} className="w-full h-full object-cover opacity-40 mix-blend-screen" alt="" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent"></div>
        <div className="absolute -top-[30%] -right-[10%] w-[70%] h-[70%] rounded-full bg-primary/20 blur-[120px]"></div>
        <div className="absolute -bottom-[20%] -left-[10%] w-[60%] h-[60%] rounded-full bg-accent/20 blur-[100px]"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md z-10 px-4"
      >
        <div className="text-center mb-10">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-2xl shadow-primary/30 mb-6">
            <Server className="text-white" size={32} />
          </div>
          <h1 className="text-4xl font-display font-bold text-white mb-2 text-glow">Infra Inventory</h1>
          <p className="text-muted-foreground">Enterprise Infrastructure Management</p>
        </div>

        <Card className="glass-panel p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex border-b border-border mb-6">
              <button
                type="button"
                className={`flex-1 pb-3 text-sm font-medium transition-colors ${isLogin ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-white'}`}
                onClick={() => setIsLogin(true)}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`flex-1 pb-3 text-sm font-medium transition-colors ${!isLogin ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-white'}`}
                onClick={() => setIsLogin(false)}
              >
                Create Account
              </button>
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" />
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@enterprise.com" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>

            <Button type="submit" className="w-full mt-2" size="lg" isLoading={isLoading}>
              {isLogin ? <><LogIn size={18}/> Sign In</> : <><UserPlus size={18}/> Create Account</>}
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck size={14} className="text-primary" />
            Secure Enterprise Authentication
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
