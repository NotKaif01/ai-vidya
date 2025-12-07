import { useState, useEffect } from "react";
import { Palette, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface Theme {
  id: string;
  name: string;
  primary: string;
  background: string;
  card: string;
  isDark: boolean;
}

const themes: Theme[] = [
  // Dark themes
  { id: "oled", name: "OLED Black", primary: "245 80% 65%", background: "0 0% 0%", card: "0 0% 5%", isDark: true },
  { id: "dark-gray", name: "Dark Gray", primary: "245 80% 65%", background: "230 15% 12%", card: "230 15% 16%", isDark: true },
  { id: "charcoal", name: "Charcoal", primary: "200 80% 55%", background: "220 20% 8%", card: "220 20% 12%", isDark: true },
  { id: "midnight", name: "Midnight Blue", primary: "220 90% 60%", background: "230 40% 10%", card: "230 35% 15%", isDark: true },
  { id: "forest", name: "Forest Night", primary: "145 70% 50%", background: "160 30% 8%", card: "160 25% 12%", isDark: true },
  { id: "wine", name: "Deep Wine", primary: "340 70% 55%", background: "350 30% 10%", card: "350 25% 14%", isDark: true },
  // Light themes
  { id: "light", name: "Light", primary: "245 80% 60%", background: "220 30% 98%", card: "0 0% 100%", isDark: false },
  { id: "cream", name: "Cream", primary: "35 90% 50%", background: "45 30% 96%", card: "45 25% 99%", isDark: false },
  { id: "mint", name: "Mint Fresh", primary: "165 70% 45%", background: "165 25% 96%", card: "165 20% 99%", isDark: false },
  { id: "lavender", name: "Lavender", primary: "270 70% 60%", background: "270 25% 97%", card: "270 20% 100%", isDark: false },
  { id: "rose", name: "Rose", primary: "350 70% 55%", background: "350 20% 97%", card: "350 15% 100%", isDark: false },
  { id: "ocean", name: "Ocean", primary: "200 80% 50%", background: "200 25% 96%", card: "200 20% 99%", isDark: false },
];

const ThemePicker = () => {
  const [currentTheme, setCurrentTheme] = useState<string>("light");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("app-theme") || "light";
    setCurrentTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  const applyTheme = (themeId: string) => {
    const theme = themes.find((t) => t.id === themeId);
    if (!theme) return;

    const root = document.documentElement;
    
    if (theme.isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    // Apply custom CSS variables
    root.style.setProperty("--primary", theme.primary);
    root.style.setProperty("--background", theme.background);
    root.style.setProperty("--card", theme.card);
    
    // Update related colors based on dark/light mode
    if (theme.isDark) {
      root.style.setProperty("--foreground", "220 20% 95%");
      root.style.setProperty("--card-foreground", "220 20% 95%");
      root.style.setProperty("--popover", theme.card);
      root.style.setProperty("--popover-foreground", "220 20% 95%");
      root.style.setProperty("--secondary", "230 20% 20%");
      root.style.setProperty("--secondary-foreground", "220 20% 90%");
      root.style.setProperty("--muted", "230 20% 20%");
      root.style.setProperty("--muted-foreground", "220 15% 60%");
      root.style.setProperty("--border", "230 20% 22%");
      root.style.setProperty("--input", "230 20% 22%");
    } else {
      root.style.setProperty("--foreground", "230 25% 15%");
      root.style.setProperty("--card-foreground", "230 25% 15%");
      root.style.setProperty("--popover", theme.card);
      root.style.setProperty("--popover-foreground", "230 25% 15%");
      root.style.setProperty("--secondary", "220 20% 94%");
      root.style.setProperty("--secondary-foreground", "230 25% 25%");
      root.style.setProperty("--muted", "220 20% 94%");
      root.style.setProperty("--muted-foreground", "220 15% 50%");
      root.style.setProperty("--border", "220 20% 90%");
      root.style.setProperty("--input", "220 20% 90%");
    }

    // Update gradient
    const hue = theme.primary.split(" ")[0];
    root.style.setProperty(
      "--gradient-primary",
      `linear-gradient(135deg, hsl(${theme.primary}) 0%, hsl(${parseInt(hue) + 35}, 70%, 55%) 100%)`
    );
    root.style.setProperty(
      "--gradient-bg",
      theme.isDark
        ? `linear-gradient(180deg, hsl(${theme.background}) 0%, hsl(${theme.background}) 100%)`
        : `linear-gradient(180deg, hsl(${theme.background}) 0%, hsl(230, 25%, 95%) 100%)`
    );

    localStorage.setItem("app-theme", themeId);
  };

  const handleThemeChange = (themeId: string) => {
    setCurrentTheme(themeId);
    applyTheme(themeId);
    setOpen(false);
  };

  const getThemePreviewStyle = (theme: Theme) => ({
    background: `hsl(${theme.background})`,
    borderColor: `hsl(${theme.primary})`,
  });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-xl hover:bg-secondary"
        >
          <Palette className="w-5 h-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-3" align="end">
        <div className="space-y-3">
          <h3 className="font-semibold text-sm text-foreground">Choose Theme</h3>
          
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium">Dark Themes</p>
            <div className="grid grid-cols-3 gap-2">
              {themes.filter(t => t.isDark).map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => handleThemeChange(theme.id)}
                  className="relative flex flex-col items-center gap-1 p-2 rounded-lg border-2 transition-all hover:scale-105"
                  style={getThemePreviewStyle(theme)}
                >
                  <div
                    className="w-6 h-6 rounded-full border-2"
                    style={{
                      background: `hsl(${theme.primary})`,
                      borderColor: currentTheme === theme.id ? "white" : "transparent",
                    }}
                  >
                    {currentTheme === theme.id && (
                      <Check className="w-full h-full p-0.5 text-white" />
                    )}
                  </div>
                  <span className="text-[10px] font-medium" style={{ color: `hsl(${theme.isDark ? "220 20% 95%" : "230 25% 15%"})` }}>
                    {theme.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium">Light Themes</p>
            <div className="grid grid-cols-3 gap-2">
              {themes.filter(t => !t.isDark).map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => handleThemeChange(theme.id)}
                  className="relative flex flex-col items-center gap-1 p-2 rounded-lg border-2 transition-all hover:scale-105"
                  style={getThemePreviewStyle(theme)}
                >
                  <div
                    className="w-6 h-6 rounded-full border-2"
                    style={{
                      background: `hsl(${theme.primary})`,
                      borderColor: currentTheme === theme.id ? "hsl(230, 25%, 15%)" : "transparent",
                    }}
                  >
                    {currentTheme === theme.id && (
                      <Check className="w-full h-full p-0.5 text-white" />
                    )}
                  </div>
                  <span className="text-[10px] font-medium" style={{ color: `hsl(${theme.isDark ? "220 20% 95%" : "230 25% 15%"})` }}>
                    {theme.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default ThemePicker;
