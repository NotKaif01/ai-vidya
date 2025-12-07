import { useNavigate } from "react-router-dom";
import { MessageCircle, FileText, ListChecks, Calendar, Sparkles, BookOpen, User, LogOut, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import ThemePicker from "@/components/ThemePicker";
import { useAuth } from "@/hooks/useAuth";

const features = [
  {
    title: "AI Chat",
    description: "Get instant answers and homework help",
    icon: MessageCircle,
    path: "/chat",
    gradient: "gradient-primary",
  },
  {
    title: "Notes Generator",
    description: "Create detailed study notes on any topic",
    icon: FileText,
    path: "/notes",
    gradient: "gradient-accent",
  },
  {
    title: "Summary Maker",
    description: "Condense long texts into key points",
    icon: ListChecks,
    path: "/summary",
    gradient: "gradient-warm",
  },
  {
    title: "Study Planner",
    description: "Generate personalized study schedules",
    icon: Calendar,
    path: "/planner",
    gradient: "gradient-success",
  },
];

const Index = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <header className="pt-8 pb-4 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              {user ? (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/saved")}
                    className="gap-2"
                  >
                    <History className="w-4 h-4" />
                    Saved
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSignOut}
                    className="gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/auth")}
                  className="gap-2"
                >
                  <User className="w-4 h-4" />
                  Sign In
                </Button>
              )}
            </div>
            <ThemePicker />
          </div>
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6 animate-fade-in">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">AI-Powered Learning</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 animate-fade-in">
              AI
              <span className="text-primary"> Vidya</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-md mx-auto animate-fade-in">
              Your all-in-one AI assistant for smarter studying and better grades
            </p>
          </div>
        </div>
      </header>

      {/* Features Grid */}
      <main className="px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <Button
                key={feature.path}
                variant="feature"
                className="h-auto p-6 flex-col items-start text-left group"
                onClick={() => navigate(feature.path)}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`w-12 h-12 rounded-xl ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground mb-1">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </Button>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-4 py-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 text-muted-foreground">
            <BookOpen className="w-5 h-5" />
            <span className="text-sm">Made for students, by AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
