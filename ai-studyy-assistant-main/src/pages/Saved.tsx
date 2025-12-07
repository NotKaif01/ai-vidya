import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, MessageCircle, FileText, ListChecks, Trash2, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import ThemePicker from "@/components/ThemePicker";

interface Conversation {
  id: string;
  title: string;
  created_at: string;
  messages?: { role: string; content: string }[];
}

interface SavedNote {
  id: string;
  topic: string;
  content: string;
  created_at: string;
}

interface SavedSummary {
  id: string;
  original_text: string;
  summary: string;
  created_at: string;
}

const Saved = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [notes, setNotes] = useState<SavedNote[]>([]);
  const [summaries, setSummaries] = useState<SavedSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedConv, setExpandedConv] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchSavedItems();
  }, [user, navigate]);

  const fetchSavedItems = async () => {
    setLoading(true);
    try {
      // Fetch conversations with messages
      const { data: convData } = await supabase
        .from("conversations")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (convData) {
        const convsWithMessages = await Promise.all(
          convData.map(async (conv) => {
            const { data: messages } = await supabase
              .from("chat_messages")
              .select("role, content")
              .eq("conversation_id", conv.id)
              .order("created_at", { ascending: true });
            return { ...conv, messages: messages || [] };
          })
        );
        setConversations(convsWithMessages);
      }

      // Fetch notes
      const { data: notesData } = await supabase
        .from("saved_notes")
        .select("*")
        .order("created_at", { ascending: false });
      setNotes(notesData || []);

      // Fetch summaries
      const { data: summariesData } = await supabase
        .from("saved_summaries")
        .select("*")
        .order("created_at", { ascending: false });
      setSummaries(summariesData || []);
    } catch (error) {
      console.error("Error fetching saved items:", error);
      toast.error("Failed to load saved items");
    } finally {
      setLoading(false);
    }
  };

  const deleteConversation = async (id: string) => {
    try {
      await supabase.from("conversations").delete().eq("id", id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      toast.success("Conversation deleted");
    } catch {
      toast.error("Failed to delete conversation");
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await supabase.from("saved_notes").delete().eq("id", id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      toast.success("Note deleted");
    } catch {
      toast.error("Failed to delete note");
    }
  };

  const deleteSummary = async (id: string) => {
    try {
      await supabase.from("saved_summaries").delete().eq("id", id);
      setSummaries((prev) => prev.filter((s) => s.id !== id));
      toast.success("Summary deleted");
    } catch {
      toast.error("Failed to delete summary");
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-bg flex flex-col">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-lg border-b border-border sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="font-semibold text-foreground text-lg">Saved Items</h1>
          </div>
          <ThemePicker />
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <Tabs defaultValue="chats" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="chats" className="gap-2">
                <MessageCircle className="w-4 h-4" />
                Chats ({conversations.length})
              </TabsTrigger>
              <TabsTrigger value="notes" className="gap-2">
                <FileText className="w-4 h-4" />
                Notes ({notes.length})
              </TabsTrigger>
              <TabsTrigger value="summaries" className="gap-2">
                <ListChecks className="w-4 h-4" />
                Summaries ({summaries.length})
              </TabsTrigger>
            </TabsList>

            {/* Chats Tab */}
            <TabsContent value="chats">
              <ScrollArea className="h-[calc(100vh-250px)]">
                {conversations.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No saved conversations yet
                  </div>
                ) : (
                  <div className="space-y-3">
                    {conversations.map((conv) => (
                      <div
                        key={conv.id}
                        className="bg-card rounded-xl border border-border/50 overflow-hidden"
                      >
                        <div
                          className="p-4 flex items-center justify-between cursor-pointer hover:bg-secondary/50 transition-colors"
                          onClick={() => setExpandedConv(expandedConv === conv.id ? null : conv.id)}
                        >
                          <div className="flex-1">
                            <h3 className="font-medium text-foreground">{conv.title}</h3>
                            <p className="text-sm text-muted-foreground">{formatDate(conv.created_at)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteConversation(conv.id);
                              }}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                            {expandedConv === conv.id ? (
                              <ChevronUp className="w-5 h-5 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-muted-foreground" />
                            )}
                          </div>
                        </div>
                        {expandedConv === conv.id && conv.messages && (
                          <div className="border-t border-border/50 p-4 bg-secondary/30 space-y-3 max-h-80 overflow-y-auto">
                            {conv.messages.map((msg, idx) => (
                              <div
                                key={idx}
                                className={`text-sm p-3 rounded-lg ${
                                  msg.role === "user"
                                    ? "bg-primary text-primary-foreground ml-8"
                                    : "bg-card mr-8"
                                }`}
                              >
                                {msg.content}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>

            {/* Notes Tab */}
            <TabsContent value="notes">
              <ScrollArea className="h-[calc(100vh-250px)]">
                {notes.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No saved notes yet
                  </div>
                ) : (
                  <div className="space-y-3">
                    {notes.map((note) => (
                      <div
                        key={note.id}
                        className="bg-card rounded-xl border border-border/50 p-4"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-medium text-foreground">{note.topic}</h3>
                            <p className="text-sm text-muted-foreground">{formatDate(note.created_at)}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteNote(note.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="text-sm text-muted-foreground line-clamp-4 whitespace-pre-wrap">
                          {note.content.slice(0, 300)}...
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>

            {/* Summaries Tab */}
            <TabsContent value="summaries">
              <ScrollArea className="h-[calc(100vh-250px)]">
                {summaries.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No saved summaries yet
                  </div>
                ) : (
                  <div className="space-y-3">
                    {summaries.map((summary) => (
                      <div
                        key={summary.id}
                        className="bg-card rounded-xl border border-border/50 p-4"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <p className="text-sm text-muted-foreground">{formatDate(summary.created_at)}</p>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteSummary(summary.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="bg-secondary/50 rounded-lg p-3 mb-3">
                          <p className="text-sm text-foreground">{summary.summary}</p>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          Original: {summary.original_text.slice(0, 150)}...
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Saved;
