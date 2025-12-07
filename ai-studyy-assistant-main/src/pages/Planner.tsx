import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Sparkles, Loader2, Clock, BookOpen, Coffee, School } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TimeSlot {
  time: string;
  endTime: string;
  subject: string;
  activity: string;
  duration: string;
  type: "study" | "break" | "school";
}

const Planner = () => {
  const navigate = useNavigate();
  const [grade, setGrade] = useState("");
  const [hours, setHours] = useState("");
  const [schedule, setSchedule] = useState<TimeSlot[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const generateSchedule = async () => {
    if (!grade || !hours || isLoading) return;

    setIsLoading(true);
    setSchedule([]);

    setTimeout(() => {
      const hoursNum = parseInt(hours);
      const subjects = getSubjectsForGrade(grade);
      const generatedSchedule: TimeSlot[] = [];
      
      // Morning slots: 7:00 AM to 12:30 PM (before school)
      let currentMinutes = 7 * 60; // 7:00 AM in minutes
      const schoolStartMinutes = 13 * 60; // 1:00 PM
      const schoolEndMinutes = 18 * 60 + 30; // 6:30 PM
      const dayEndMinutes = 21 * 60; // 9:00 PM
      
      let studyMinutesUsed = 0;
      const totalStudyMinutes = hoursNum * 60;
      let subjectIndex = 0;

      // Morning study session (7 AM - 12:30 PM)
      while (currentMinutes < schoolStartMinutes - 30 && studyMinutesUsed < totalStudyMinutes) {
        const subject = subjects[subjectIndex % subjects.length];
        const slotDuration = 45; // 45 min study slots
        
        if (currentMinutes + slotDuration > schoolStartMinutes - 30) break;
        
        generatedSchedule.push({
          time: formatTime(currentMinutes),
          endTime: formatTime(currentMinutes + slotDuration),
          subject: subject.name,
          activity: subject.activities[subjectIndex % subject.activities.length],
          duration: `${slotDuration} min`,
          type: "study",
        });
        
        currentMinutes += slotDuration;
        studyMinutesUsed += slotDuration;
        subjectIndex++;
        
        // Add break after every 2 study sessions
        if (subjectIndex % 2 === 0 && currentMinutes + 15 < schoolStartMinutes - 30 && studyMinutesUsed < totalStudyMinutes) {
          generatedSchedule.push({
            time: formatTime(currentMinutes),
            endTime: formatTime(currentMinutes + 15),
            subject: "Break",
            activity: "Rest, have a healthy snack, or stretch",
            duration: "15 min",
            type: "break",
          });
          currentMinutes += 15;
        }
      }

      // Lunch break before school
      if (generatedSchedule.length > 0) {
        generatedSchedule.push({
          time: formatTime(schoolStartMinutes - 30),
          endTime: formatTime(schoolStartMinutes),
          subject: "Lunch",
          activity: "Have a nutritious meal before school",
          duration: "30 min",
          type: "break",
        });
      }

      // School time block
      generatedSchedule.push({
        time: formatTime(schoolStartMinutes),
        endTime: formatTime(schoolEndMinutes),
        subject: "School Time",
        activity: "Attend school classes and activities",
        duration: "5 hrs 30 min",
        type: "school",
      });

      // Evening snack break
      generatedSchedule.push({
        time: formatTime(schoolEndMinutes),
        endTime: formatTime(schoolEndMinutes + 30),
        subject: "Evening Break",
        activity: "Snack, freshen up, and relax after school",
        duration: "30 min",
        type: "break",
      });

      // Evening study session (7:00 PM - 9:00 PM)
      currentMinutes = schoolEndMinutes + 30;
      
      while (currentMinutes < dayEndMinutes && studyMinutesUsed < totalStudyMinutes) {
        const subject = subjects[subjectIndex % subjects.length];
        const remainingStudyMinutes = totalStudyMinutes - studyMinutesUsed;
        const remainingDayMinutes = dayEndMinutes - currentMinutes;
        const slotDuration = Math.min(45, remainingStudyMinutes, remainingDayMinutes);
        
        if (slotDuration < 15) break;
        
        generatedSchedule.push({
          time: formatTime(currentMinutes),
          endTime: formatTime(currentMinutes + slotDuration),
          subject: subject.name,
          activity: subject.activities[subjectIndex % subject.activities.length],
          duration: `${slotDuration} min`,
          type: "study",
        });
        
        currentMinutes += slotDuration;
        studyMinutesUsed += slotDuration;
        subjectIndex++;
        
        // Add short break between evening sessions
        if (currentMinutes + 10 < dayEndMinutes && studyMinutesUsed < totalStudyMinutes && subjectIndex % 2 === 0) {
          generatedSchedule.push({
            time: formatTime(currentMinutes),
            endTime: formatTime(currentMinutes + 10),
            subject: "Short Break",
            activity: "Quick stretch or water break",
            duration: "10 min",
            type: "break",
          });
          currentMinutes += 10;
        }
      }

      setSchedule(generatedSchedule);
      setIsLoading(false);
    }, 1500);
  };

  const formatTime = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    const period = h >= 12 ? "PM" : "AM";
    const displayHour = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${displayHour}:${m.toString().padStart(2, "0")} ${period}`;
  };

  const getSubjectsForGrade = (grade: string) => {
    const baseSubjects = [
      { name: "Mathematics", activities: ["Practice numerical problems", "Review formulas and theorems", "Solve previous year questions"] },
      { name: "Science", activities: ["Read chapter concepts", "Draw diagrams and flowcharts", "Revise experiments"] },
      { name: "English", activities: ["Grammar practice", "Reading comprehension", "Essay writing practice"] },
      { name: "Social Studies", activities: ["Map work and geography", "History timeline revision", "Civics concepts review"] },
      { name: "Hindi/Regional Language", activities: ["Grammar and composition", "Literature review", "Writing practice"] },
    ];

    if (grade.includes("11") || grade.includes("12")) {
      if (grade.includes("Science")) {
        return [
          { name: "Physics", activities: ["Numerical problems", "Concept diagrams", "Formula revision"] },
          { name: "Chemistry", activities: ["Organic reactions", "Inorganic chemistry", "Physical chemistry numericals"] },
          { name: "Mathematics", activities: ["Calculus practice", "Algebra problems", "Coordinate geometry"] },
          { name: "Biology/CS", activities: ["Diagram practice", "Theory revision", "Previous papers"] },
        ];
      } else if (grade.includes("Commerce")) {
        return [
          { name: "Accountancy", activities: ["Journal entries practice", "Balance sheet preparation", "Ratio analysis"] },
          { name: "Business Studies", activities: ["Case study analysis", "Theory revision", "Concept mapping"] },
          { name: "Economics", activities: ["Graph practice", "Numerical problems", "Theory concepts"] },
          { name: "Mathematics", activities: ["Statistics problems", "Business math", "Practice questions"] },
        ];
      } else {
        return [
          { name: "History", activities: ["Timeline creation", "Map work", "Essay writing"] },
          { name: "Political Science", activities: ["Constitution concepts", "Current affairs", "Answer writing"] },
          { name: "Geography", activities: ["Map pointing", "Diagram practice", "Case studies"] },
          { name: "Sociology/Psychology", activities: ["Theory revision", "Case analysis", "Concept notes"] },
        ];
      }
    }

    return baseSubjects;
  };

  const grades = [
    "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10",
    "Grade 11 - Science", "Grade 11 - Commerce", "Grade 11 - Arts",
    "Grade 12 - Science", "Grade 12 - Commerce", "Grade 12 - Arts",
  ];

  const studyHours = ["1", "2", "3", "4", "5", "6"];

  const getSlotStyle = (type: string) => {
    switch (type) {
      case "school":
        return "bg-primary/10 border-primary/30";
      case "break":
        return "bg-secondary/50 border-secondary";
      default:
        return "bg-background border-border/50 hover:border-primary/20";
    }
  };

  const getSlotIcon = (type: string) => {
    switch (type) {
      case "school":
        return <School className="w-4 h-4 text-primary" />;
      case "break":
        return <Coffee className="w-4 h-4 text-muted-foreground" />;
      default:
        return <BookOpen className="w-4 h-4 text-primary" />;
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex flex-col">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-lg border-b border-border sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-success flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground">Study Planner</h1>
              <p className="text-xs text-muted-foreground">7 AM - 9 PM schedule</p>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Input Section */}
          <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 animate-fade-in">
            <h2 className="text-lg font-semibold text-foreground mb-2">
              Create Your Study Schedule
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              Schedule runs from 7 AM to 9 PM with school break from 1 PM to 6:30 PM
            </p>
            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Select your grade
                </label>
                <Select value={grade} onValueChange={setGrade}>
                  <SelectTrigger className="h-12 bg-background border-border/50 rounded-xl">
                    <SelectValue placeholder="Choose grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {grades.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Daily study hours (excluding school)
                </label>
                <Select value={hours} onValueChange={setHours}>
                  <SelectTrigger className="h-12 bg-background border-border/50 rounded-xl">
                    <SelectValue placeholder="Select hours" />
                  </SelectTrigger>
                  <SelectContent>
                    {studyHours.map((h) => (
                      <SelectItem key={h} value={h}>
                        {h} {parseInt(h) === 1 ? "hour" : "hours"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              variant="gradient-success"
              className="w-full h-12"
              onClick={generateSchedule}
              disabled={!grade || !hours || isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Study Plan
                </>
              )}
            </Button>
          </div>

          {/* Output Section */}
          {(schedule.length > 0 || isLoading) && (
            <div className="bg-card rounded-2xl shadow-card border border-border/50 overflow-hidden animate-fade-in">
              <div className="px-6 py-4 border-b border-border/50">
                <h2 className="font-semibold text-foreground">Your Daily Study Timetable</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {grade} • {hours} {parseInt(hours) === 1 ? "hour" : "hours"} of self-study
                </p>
              </div>
              <ScrollArea className="h-[450px]">
                {isLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mx-auto mb-3" />
                      <p className="text-muted-foreground">Creating your personalized schedule...</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 space-y-3">
                    {schedule.map((slot, index) => (
                      <div
                        key={index}
                        className={`flex gap-4 p-4 rounded-xl border transition-colors animate-fade-in ${getSlotStyle(slot.type)}`}
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="flex flex-col items-center justify-center min-w-[90px]">
                          <Clock className="w-4 h-4 text-muted-foreground mb-1" />
                          <span className="text-sm font-medium text-foreground">
                            {slot.time}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            to {slot.endTime}
                          </span>
                          <span className="text-xs text-primary mt-1">
                            {slot.duration}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {getSlotIcon(slot.type)}
                            <h3 className="font-medium text-foreground">
                              {slot.subject}
                            </h3>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {slot.activity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Planner;
