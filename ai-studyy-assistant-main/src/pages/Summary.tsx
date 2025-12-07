import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ListChecks, Sparkles, Loader2, Copy, Check, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import ThemePicker from "@/components/ThemePicker";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const SUMMARIZE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/summarize`;

const Summary = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const generateSummary = async () => {
    if (!text.trim() || isLoading) return;

    setIsLoading(true);
    setSummary("");

    try {
      const response = await fetch(SUMMARIZE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ text: text.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to generate summary");
      }

      const data = await response.json();
      setSummary(data.summary);
    } catch (error) {
      console.error("Summary error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to generate summary");
    } finally {
      setIsLoading(false);
    }
  };

  const saveSummary = async () => {
    if (!user) {
      toast.error("Please sign in to save summaries");
      navigate("/auth");
      return;
    }

    if (!summary.trim()) {
      toast.error("No summary to save");
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase.from("saved_summaries").insert({
        user_id: user.id,
        original_text: text.trim(),
        summary: summary,
      });

      if (error) throw error;
      toast.success("Summary saved!");
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Failed to save summary");
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    toast.success("Summary copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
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
              <div className="w-10 h-10 rounded-xl gradient-warm flex items-center justify-center">
                <ListChecks className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-semibold text-foreground">Summary Maker</h1>
                <p className="text-xs text-muted-foreground">Condense long texts</p>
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
              Paste your text here
            </label>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste a long paragraph, article, or any text you want to summarize..."
              className="min-h-[200px] bg-background border-border/50 rounded-xl resize-none"
            />
            <div className="flex items-center justify-between mt-4">
              <span className="text-sm text-muted-foreground">
                {text.split(/\s+/).filter(Boolean).length} words
              </span>
              <Button
                variant="gradient-warm"
                onClick={generateSummary}
                disabled={!text.trim() || isLoading}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Summarize
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Output Section */}
          {(summary || isLoading) && (
            <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 animate-fade-in">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-foreground">Summary</h2>
                <div className="flex items-center gap-2">
                  {summary && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={saveSummary}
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
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
                    <p className="text-muted-foreground">Generating summary...</p>
                  </div>
                </div>
              ) : (
                <div className="bg-secondary/50 rounded-xl p-4">
                  <p className="text-foreground leading-relaxed">{summary}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Summary;
