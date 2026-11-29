import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  CalendarDays,
  Clock,
  Coffee,
  Database,
  FlaskConical,
  LayoutGrid,
  List,
  MapPin,
  Sparkles,
  User,
} from 'lucide-react';
import { useStudentStore } from '@/stores/studentStore';
import { cn } from '@/lib/utils';
import { Badge, Button, Card, CardContent, CardHeader, EmptyState, type BadgeVariant } from '@/components/ui';

type DayKey = '1' | '2' | '3' | '4' | '5' | '6';
type SlotType = 'theory' | 'practical' | 'elective' | 'break';

interface TimetableSlot {
  id: string;
  dayOfWeek: number; // 1 = Mon ... 6 = Sat
  startTime: string;
  endTime: string;
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  room: string;
  type: SlotType;
}

const DAYS: Array<{ key: DayKey; dayNum: number; short: string; full: string }> = [
  { key: '1', dayNum: 1, short: 'Mon', full: 'Monday' },
  { key: '2', dayNum: 2, short: 'Tue', full: 'Tuesday' },
  { key: '3', dayNum: 3, short: 'Wed', full: 'Wednesday' },
  { key: '4', dayNum: 4, short: 'Thu', full: 'Thursday' },
  { key: '5', dayNum: 5, short: 'Fri', full: 'Friday' },
  { key: '6', dayNum: 6, short: 'Sat', full: 'Saturday' },
];

const DEMO_WEEKLY_TIMETABLE: TimetableSlot[] = [
  // Monday (1)
  {
    id: 'tt-mon-1',
    dayOfWeek: 1,
    startTime: '09:00',
    endTime: '10:00',
    subjectCode: 'CS501',
    subjectName: 'Design & Analysis of Algorithms',
    facultyName: 'Dr. Anjali Verma',
    room: 'LH-301',
    type: 'theory',
  },
  {
    id: 'tt-mon-2',
    dayOfWeek: 1,
    startTime: '10:15',
    endTime: '11:15',
    subjectCode: 'CS502',
    subjectName: 'Database Management Systems',
    facultyName: 'Prof. Vikram Rao',
    room: 'LH-302',
    type: 'theory',
  },
  {
    id: 'tt-mon-3',
    dayOfWeek: 1,
    startTime: '11:30',
    endTime: '12:30',
    subjectCode: 'CS503',
    subjectName: 'Operating Systems',
    facultyName: 'Dr. Siddharth Menon',
    room: 'LH-301',
    type: 'theory',
  },
  {
    id: 'tt-mon-break',
    dayOfWeek: 1,
    startTime: '12:30',
    endTime: '13:30',
    subjectCode: 'LUNCH',
    subjectName: 'Lunch & Campus Break',
    facultyName: 'Central Cafeteria',
    room: 'Student Plaza',
    type: 'break',
  },
  {
    id: 'tt-mon-4',
    dayOfWeek: 1,
    startTime: '13:30',
    endTime: '15:30',
    subjectCode: 'CS508L',
    subjectName: 'Algorithms & ML Computing Lab',
    facultyName: 'Dr. Anjali Verma',
    room: 'CSE-Lab-1',
    type: 'practical',
  },

  // Tuesday (2)
  {
    id: 'tt-tue-1',
    dayOfWeek: 2,
    startTime: '09:00',
    endTime: '10:00',
    subjectCode: 'CS504',
    subjectName: 'Computer Networks',
    facultyName: 'Dr. Meera Nair',
    room: 'LH-204',
    type: 'theory',
  },
  {
    id: 'tt-tue-2',
    dayOfWeek: 2,
    startTime: '10:15',
    endTime: '11:15',
    subjectCode: 'CS505',
    subjectName: 'Machine Learning Foundations',
    facultyName: 'Dr. Rohan Kulkarni',
    room: 'LH-205',
    type: 'elective',
  },
  {
    id: 'tt-tue-3',
    dayOfWeek: 2,
    startTime: '11:30',
    endTime: '12:30',
    subjectCode: 'CS507',
    subjectName: 'Software Engineering & Agile',
    facultyName: 'Prof. Kavita Iyer',
    room: 'LH-304',
    type: 'theory',
  },
  {
    id: 'tt-tue-break',
    dayOfWeek: 2,
    startTime: '12:30',
    endTime: '13:30',
    subjectCode: 'LUNCH',
    subjectName: 'Lunch & Campus Break',
    facultyName: 'Central Cafeteria',
    room: 'Student Plaza',
    type: 'break',
  },
  {
    id: 'tt-tue-4',
    dayOfWeek: 2,
    startTime: '14:00',
    endTime: '16:00',
    subjectCode: 'CS506L',
    subjectName: 'DBMS & OS Integrated Lab',
    facultyName: 'Prof. Vikram Rao',
    room: 'CSE-Lab-2',
    type: 'practical',
  },

  // Wednesday (3)
  {
    id: 'tt-wed-1',
    dayOfWeek: 3,
    startTime: '09:00',
    endTime: '10:00',
    subjectCode: 'CS502',
    subjectName: 'Database Management Systems',
    facultyName: 'Prof. Vikram Rao',
    room: 'LH-302',
    type: 'theory',
  },
  {
    id: 'tt-wed-2',
    dayOfWeek: 3,
    startTime: '10:15',
    endTime: '11:15',
    subjectCode: 'CS503',
    subjectName: 'Operating Systems',
    facultyName: 'Dr. Siddharth Menon',
    room: 'LH-301',
    type: 'theory',
  },
  {
    id: 'tt-wed-3',
    dayOfWeek: 3,
    startTime: '11:30',
    endTime: '12:30',
    subjectCode: 'CS501',
    subjectName: 'Design & Analysis of Algorithms',
    facultyName: 'Dr. Anjali Verma',
    room: 'LH-301',
    type: 'theory',
  },
  {
    id: 'tt-wed-break',
    dayOfWeek: 3,
    startTime: '12:30',
    endTime: '13:30',
    subjectCode: 'LUNCH',
    subjectName: 'Lunch & Campus Break',
    facultyName: 'Central Cafeteria',
    room: 'Student Plaza',
    type: 'break',
  },
  {
    id: 'tt-wed-4',
    dayOfWeek: 3,
    startTime: '13:30',
    endTime: '14:30',
    subjectCode: 'CS505',
    subjectName: 'Machine Learning Foundations',
    facultyName: 'Dr. Rohan Kulkarni',
    room: 'LH-205',
    type: 'elective',
  },

  // Thursday (4)
  {
    id: 'tt-thu-1',
    dayOfWeek: 4,
    startTime: '09:00',
    endTime: '10:00',
    subjectCode: 'CS504',
    subjectName: 'Computer Networks',
    facultyName: 'Dr. Meera Nair',
    room: 'LH-204',
    type: 'theory',
  },
  {
    id: 'tt-thu-2',
    dayOfWeek: 4,
    startTime: '10:15',
    endTime: '11:15',
    subjectCode: 'CS501',
    subjectName: 'Design & Analysis of Algorithms',
    facultyName: 'Dr. Anjali Verma',
    room: 'LH-301',
    type: 'theory',
  },
  {
    id: 'tt-thu-3',
    dayOfWeek: 4,
    startTime: '11:30',
    endTime: '12:30',
    subjectCode: 'CS507',
    subjectName: 'Software Engineering & Agile',
    facultyName: 'Prof. Kavita Iyer',
    room: 'LH-304',
    type: 'theory',
  },
  {
    id: 'tt-thu-break',
    dayOfWeek: 4,
    startTime: '12:30',
    endTime: '13:30',
    subjectCode: 'LUNCH',
    subjectName: 'Lunch & Campus Break',
    facultyName: 'Central Cafeteria',
    room: 'Student Plaza',
    type: 'break',
  },
  {
    id: 'tt-thu-4',
    dayOfWeek: 4,
    startTime: '14:00',
    endTime: '16:00',
    subjectCode: 'CS506L',
    subjectName: 'DBMS & OS Integrated Lab',
    facultyName: 'Prof. Vikram Rao',
    room: 'CSE-Lab-2',
    type: 'practical',
  },

  // Friday (5)
  {
    id: 'tt-fri-1',
    dayOfWeek: 5,
    startTime: '09:00',
    endTime: '10:00',
    subjectCode: 'CS503',
    subjectName: 'Operating Systems',
    facultyName: 'Dr. Siddharth Menon',
    room: 'LH-301',
    type: 'theory',
  },
  {
    id: 'tt-fri-2',
    dayOfWeek: 5,
    startTime: '10:15',
    endTime: '11:15',
    subjectCode: 'CS502',
    subjectName: 'Database Management Systems',
    facultyName: 'Prof. Vikram Rao',
    room: 'LH-302',
    type: 'theory',
  },
  {
    id: 'tt-fri-3',
    dayOfWeek: 5,
    startTime: '11:30',
    endTime: '12:30',
    subjectCode: 'CS505',
    subjectName: 'Machine Learning Foundations',
    facultyName: 'Dr. Rohan Kulkarni',
    room: 'LH-205',
    type: 'elective',
  },
  {
    id: 'tt-fri-break',
    dayOfWeek: 5,
    startTime: '12:30',
    endTime: '13:30',
    subjectCode: 'LUNCH',
    subjectName: 'Lunch & Campus Break',
    facultyName: 'Central Cafeteria',
    room: 'Student Plaza',
    type: 'break',
  },
  {
    id: 'tt-fri-4',
    dayOfWeek: 5,
    startTime: '13:30',
    endTime: '15:30',
    subjectCode: 'CS508L',
    subjectName: 'Algorithms & ML Computing Lab',
    facultyName: 'Dr. Anjali Verma',
    room: 'CSE-Lab-1',
    type: 'practical',
  },

  // Saturday (6)
  {
    id: 'tt-sat-1',
    dayOfWeek: 6,
    startTime: '09:30',
    endTime: '10:30',
    subjectCode: 'CS504',
    subjectName: 'Computer Networks',
    facultyName: 'Dr. Meera Nair',
    room: 'LH-204',
    type: 'theory',
  },
  {
    id: 'tt-sat-2',
    dayOfWeek: 6,
    startTime: '10:45',
    endTime: '11:45',
    subjectCode: 'CS507',
    subjectName: 'Software Engineering & Agile',
    facultyName: 'Prof. Kavita Iyer',
    room: 'Seminar Hall B',
    type: 'theory',
  },
];

const TYPE_META: Record<
  SlotType,
  { label: string; badgeVariant: BadgeVariant; accentBorder: string }
> = {
  theory: {
    label: 'Theory',
    badgeVariant: 'primary',
    accentBorder: 'border-l-[var(--color-primary)]',
  },
  practical: {
    label: 'Practical Lab',
    badgeVariant: 'info',
    accentBorder: 'border-l-[var(--color-cyan)]',
  },
  elective: {
    label: 'Elective',
    badgeVariant: 'success',
    accentBorder: 'border-l-[var(--color-success)]',
  },
  break: {
    label: 'Break',
    badgeVariant: 'neutral',
    accentBorder: 'border-l-[var(--color-border)]',
  },
};

function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${String(h12).padStart(2, '0')}:${mStr} ${period}`;
}

function toMinutes(time24: string): number {
  const [h, m] = time24.split(':').map(Number);
  return h * 60 + m;
}

export function Timetable() {
  const { profile, departmentName, isDemoData } = useStudentStore();

  const [{ jsDay, currentDayNum, currentMinutes }] = useState(() => {
    const now = new Date();
    const day = now.getDay(); // 0=Sun, 1=Mon ... 6=Sat
    return {
      jsDay: day,
      currentDayNum: day >= 1 && day <= 6 ? day : 1,
      currentMinutes: now.getHours() * 60 + now.getMinutes(),
    };
  });
  const currentDayKey = String(currentDayNum) as DayKey;

  const [selectedDay, setSelectedDay] = useState<DayKey>(currentDayKey);
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');

  const selectedDayObj = useMemo(
    () => DAYS.find((d) => d.key === selectedDay) ?? DAYS[0],
    [selectedDay],
  );

  const daySlots = useMemo(
    () =>
      DEMO_WEEKLY_TIMETABLE.filter((slot) => slot.dayOfWeek === Number(selectedDay)).sort(
        (a, b) => toMinutes(a.startTime) - toMinutes(b.startTime),
      ),
    [selectedDay],
  );

  const weeklyStats = useMemo(() => {
    const classSlots = DEMO_WEEKLY_TIMETABLE.filter((s) => s.type !== 'break');
    const totalHours = classSlots.reduce(
      (acc, s) => acc + (toMinutes(s.endTime) - toMinutes(s.startTime)) / 60,
      0,
    );
    const todayCount = classSlots.filter((s) => s.dayOfWeek === currentDayNum).length;
    const labCount = classSlots.filter((s) => s.type === 'practical').length;
    return {
      totalClasses: classSlots.length,
      totalHours: Math.round(totalHours),
      todayCount,
      labCount,
    };
  }, [currentDayNum]);

  const getSlotStatus = (slot: TimetableSlot): 'live' | 'upcoming' | 'completed' | null => {
    if (slot.dayOfWeek !== currentDayNum || jsDay === 0) return null;
    const start = toMinutes(slot.startTime);
    const end = toMinutes(slot.endTime);
    if (currentMinutes >= start && currentMinutes <= end) return 'live';
    if (currentMinutes < start) return 'upcoming';
    return 'completed';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6 pb-8"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-[var(--color-text-primary)]">
              Weekly Timetable
            </h1>
            {isDemoData && (
              <Badge variant="info" size="sm" dot>
                <Database className="h-3 w-3" />
                Demo Data
              </Badge>
            )}
          </div>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Semester {profile.semester} • {departmentName} • AY {profile.academicYear}
          </p>
        </div>

        {/* View Mode Switcher (Desktop & Tablet) */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            variant={viewMode === 'day' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setViewMode('day')}
            leftIcon={<List className="h-4 w-4" />}
          >
            Day View
          </Button>
          <Button
            variant={viewMode === 'week' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setViewMode('week')}
            leftIcon={<LayoutGrid className="h-4 w-4" />}
          >
            Week Grid
          </Button>
        </div>
      </div>

      {/* Quick Weekly Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card hoverGlow className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                Today&apos;s Classes
              </p>
              <p className="text-2xl font-bold font-display text-[var(--color-text-primary)] mt-1">
                {jsDay === 0 ? 0 : weeklyStats.todayCount}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
              <CalendarDays className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card hoverGlow className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                Weekly Sessions
              </p>
              <p className="text-2xl font-bold font-display text-[var(--color-text-primary)] mt-1">
                {weeklyStats.totalClasses}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--color-success)]/10 text-[var(--color-success)]">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card hoverGlow className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                Lab Sessions
              </p>
              <p className="text-2xl font-bold font-display text-[var(--color-text-primary)] mt-1">
                {weeklyStats.labCount}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--color-cyan)]/10 text-[var(--color-cyan)]">
              <FlaskConical className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card hoverGlow className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                Contact Hours
              </p>
              <p className="text-2xl font-bold font-display text-[var(--color-text-primary)] mt-1">
                {weeklyStats.totalHours}h
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--color-warning)]/10 text-[var(--color-warning)]">
              <Clock className="h-5 w-5" />
            </div>
          </div>
        </Card>
      </div>

      {viewMode === 'day' ? (
        <>
          {/* Day Tabs (Mon–Sat) with Current Day Highlighted */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {DAYS.map((day) => {
              const isSelected = selectedDay === day.key;
              const isToday = day.dayNum === currentDayNum && jsDay !== 0;
              const count = DEMO_WEEKLY_TIMETABLE.filter(
                (s) => s.dayOfWeek === day.dayNum && s.type !== 'break',
              ).length;

              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setSelectedDay(day.key)}
                  className={cn(
                    'relative flex items-center gap-2.5 px-4 py-3 rounded-2xl border text-sm font-semibold transition-all duration-200 shrink-0',
                    isSelected
                      ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)] border-[var(--color-primary)] shadow-md shadow-[var(--color-primary)]/20'
                      : isToday
                        ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/15'
                        : 'bg-[var(--color-card)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-[var(--color-hover)] hover:text-[var(--color-text-primary)]',
                  )}
                >
                  <span className="hidden sm:inline">{day.full}</span>
                  <span className="sm:hidden">{day.short}</span>

                  {isToday && (
                    <span
                      className={cn(
                        'px-1.5 py-0.5 text-[10px] font-bold uppercase rounded-full',
                        isSelected
                          ? 'bg-black/15 dark:bg-black/20'
                          : 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]',
                      )}
                    >
                      Today
                    </span>
                  )}

                  <span
                    className={cn(
                      'px-1.5 py-0.5 text-[11px] rounded-full font-bold',
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]',
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Day Schedule */}
          <Card>
            <CardHeader
              title={`${selectedDayObj.full} Schedule`}
              subtitle={
                selectedDayObj.dayNum === currentDayNum && jsDay !== 0
                  ? 'Today’s active academic schedule'
                  : `Showing all classes & lab slots for ${selectedDayObj.full}`
              }
              action={
                selectedDayObj.dayNum === currentDayNum && jsDay !== 0 ? (
                  <Badge variant="primary" size="sm" dot>
                    <Sparkles className="h-3 w-3" />
                    Current Day
                  </Badge>
                ) : null
              }
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedDay}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-3"
              >
                {daySlots.length === 0 ? (
                  <EmptyState
                    icon={<CalendarDays className="h-6 w-6" />}
                    title="No classes scheduled"
                    description={`There are no sessions scheduled for ${selectedDayObj.full}.`}
                  />
                ) : (
                  daySlots.map((slot) => {
                    const meta = TYPE_META[slot.type];
                    const liveStatus = getSlotStatus(slot);

                    if (slot.type === 'break') {
                      return (
                        <div
                          key={slot.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-secondary)]/50"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-[var(--color-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                              <Coffee className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                                {slot.subjectName}
                              </p>
                              <p className="text-xs text-[var(--color-text-secondary)]">
                                {slot.room}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                            {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={slot.id}
                        className={cn(
                          'p-4 rounded-2xl border border-[var(--color-border)] border-l-4 bg-[var(--color-card)] hover:bg-[var(--color-hover)]/40 transition-colors',
                          meta.accentBorder,
                          liveStatus === 'live' && 'ring-2 ring-[var(--color-primary)]/40 bg-[var(--color-primary)]/5',
                        )}
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          {/* Time + Subject */}
                          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 min-w-0">
                            <div className="sm:min-w-[148px] shrink-0">
                              <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--color-text-primary)]">
                                <Clock className="h-4 w-4 text-[var(--color-primary)] shrink-0" />
                                <span>
                                  {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                                </span>
                              </div>
                              <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5 pl-5 sm:pl-5">
                                {Math.round((toMinutes(slot.endTime) - toMinutes(slot.startTime)))} mins
                              </p>
                            </div>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                                  {slot.subjectCode}
                                </span>
                                <h3 className="text-base font-semibold text-[var(--color-text-primary)] truncate">
                                  {slot.subjectName}
                                </h3>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-[var(--color-text-secondary)]">
                                <span className="inline-flex items-center gap-1.5">
                                  <User className="h-3.5 w-3.5" />
                                  {slot.facultyName}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin className="h-3.5 w-3.5" />
                                  {slot.room}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Badges */}
                          <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                            <Badge variant={meta.badgeVariant} size="sm">
                              {meta.label}
                            </Badge>
                            {liveStatus === 'live' && (
                              <Badge variant="success" size="sm" dot>
                                Ongoing Now
                              </Badge>
                            )}
                            {liveStatus === 'upcoming' && (
                              <Badge variant="warning" size="sm">
                                Upcoming
                              </Badge>
                            )}
                            {liveStatus === 'completed' && (
                              <Badge variant="neutral" size="sm">
                                Completed
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </motion.div>
            </AnimatePresence>
          </Card>
        </>
      ) : (
        /* Full Week Grid View (Responsive Horizontal Scroll on Mobile) */
        <Card>
          <CardHeader
            title="Full Week Overview (Mon – Sat)"
            subtitle="Side-by-side weekly schedule across all 6 working days"
          />
          <CardContent className="overflow-x-auto pb-2">
            <div className="grid grid-cols-6 gap-3 min-w-[960px]">
              {DAYS.map((day) => {
                const isToday = day.dayNum === currentDayNum && jsDay !== 0;
                const slots = DEMO_WEEKLY_TIMETABLE.filter(
                  (s) => s.dayOfWeek === day.dayNum && s.type !== 'break',
                );

                return (
                  <div
                    key={day.key}
                    className={cn(
                      'rounded-2xl border p-3 space-y-2.5',
                      isToday
                        ? 'border-[var(--color-primary)]/50 bg-[var(--color-primary)]/5'
                        : 'border-[var(--color-border)] bg-[var(--color-surface-secondary)]/40',
                    )}
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-[var(--color-border)]">
                      <span className="text-sm font-bold text-[var(--color-text-primary)]">
                        {day.full}
                      </span>
                      {isToday && (
                        <Badge variant="primary" size="sm">
                          Today
                        </Badge>
                      )}
                    </div>

                    <div className="space-y-2">
                      {slots.map((slot) => {
                        const meta = TYPE_META[slot.type];
                        return (
                          <div
                            key={slot.id}
                            className={cn(
                              'p-2.5 rounded-xl border border-[var(--color-border)] border-l-4 bg-[var(--color-card)]',
                              meta.accentBorder,
                            )}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] font-mono font-bold text-[var(--color-primary)]">
                                {slot.subjectCode}
                              </span>
                              <span className="text-[10px] font-medium text-[var(--color-text-secondary)]">
                                {slot.room}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[var(--color-text-primary)] mt-1 line-clamp-2">
                              {slot.subjectName}
                            </p>
                            <p className="text-[11px] text-[var(--color-text-secondary)] mt-1 truncate">
                              {slot.facultyName}
                            </p>
                            <p className="text-[10px] font-medium text-[var(--color-text-secondary)] mt-1">
                              {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}

export default Timetable;
