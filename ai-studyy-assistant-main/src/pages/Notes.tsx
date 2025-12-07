import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, FileText, Sparkles, Loader2, Copy, Check, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import ThemePicker from "@/components/ThemePicker";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const Notes = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const NOTES_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-notes`;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [notes]);

  const generateNotes = async () => {
    if (!topic.trim() || isLoading) return;

    setIsLoading(true);
    setNotes("");

    try {
      const response = await fetch(NOTES_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ topic: topic.trim() }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          toast.error("Rate limit exceeded. Please try again later.");
          setIsLoading(false);
          return;
        }
        if (response.status === 402) {
          toast.error("Please add credits to continue using AI features.");
          setIsLoading(false);
          return;
        }
        throw new Error('Failed to generate notes');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader available');

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        
        let newlineIndex: number;
        while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              setNotes(prev => prev + content);
            }
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }
    } catch (error) {
      console.error('Error generating notes:', error);
      toast.error("Failed to generate notes. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const saveNotes = async () => {
    if (!user) {
      toast.error("Please sign in to save notes");
      navigate("/auth");
      return;
    }

    if (!notes.trim()) {
      toast.error("No notes to save");
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase.from("saved_notes").insert({
        user_id: user.id,
        topic: topic.trim(),
        content: notes,
      });

      if (error) throw error;
      toast.success("Notes saved!");
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Failed to save notes");
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(notes);
    setCopied(true);
    toast.success("Notes copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const formatNotes = (text: string) => {
    return text
      .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold text-foreground mb-4 mt-6">$1</h1>')
      .replace(/^## (.+)$/gm, '<h2 class="text-xl font-semibold text-foreground mb-3 mt-5">$1</h2>')
      .replace(/^### (.+)$/gm, '<h3 class="text-lg font-medium text-foreground mb-2 mt-4">$1</h3>')
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-primary">$1</strong>')
      .replace(/^\- (.+)$/gm, '<li class="ml-4 text-muted-foreground mb-1">• $1</li>')
      .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 text-muted-foreground mb-1">$&</li>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="min-h-screen gradient-bg flex flex-col">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-lg border-b border-border sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center">
                <FileText className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <h1 className="font-semibold text-foreground">Notes Generator</h1>
                <p className="text-xs text-muted-foreground">AI-powered study notes</p>
              </div>
            </div>
          </div>
          <ThemePicker />
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Input Section */}
          <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 animate-fade-in">
            <label className="block text-sm font-medium text-foreground mb-3">
              Enter a topic to generate comprehensive study notes
            </label>
            <div className="flex gap-3">
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Photosynthesis, French Revolution, Newton's Laws..."
                className="flex-1 h-12 bg-background border-border/50 rounded-xl"
                onKeyDown={(e) => e.key === "Enter" && generateNotes()}
              />
              <Button
                variant="gradient-accent"
                className="h-12 px-6"
                onClick={generateNotes}
                disabled={!topic.trim() || isLoading}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Output Section */}
          {(notes || isLoading) && (
            <div className="bg-card rounded-2xl shadow-card border border-border/50 overflow-hidden animate-fade-in">
              <div className="px-6 py-4 border-b border-border/50 flex items-center justify-between">
                <h2 className="font-semibold text-foreground">Generated Notes</h2>
                <div className="flex items-center gap-2">
                  {notes && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={saveNotes}
                        disabled={isSaving}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        {isSaving ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4 mr-2" />
                        )}
                        Save
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={copyToClipboard}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 mr-2" />
                        ) : (
                          <Copy className="w-4 h-4 mr-2" />
                        )}
                        {copied ? "Copied" : "Copy"}
                      </Button>
                    </>
                  )}
                </div>
              </div>
              <ScrollArea className="h-[450px]" ref={scrollRef}>
                <div className="p-6">
                  {isLoading && !notes ? (
                    <div className="flex items-center justify-center h-full min-h-[200px]">
                      <div className="text-center">
                        <Loader2 className="w-8 h-8 animate-spin text-accent mx-auto mb-3" />
                        <p className="text-muted-foreground">Creating comprehensive notes...</p>
                      </div>
                    </div>
                  ) : (
                    <div 
                      className="prose prose-sm max-w-none text-foreground leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: formatNotes(notes) }}
                    />
                  )}
                </div>
              </ScrollArea>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notes;
