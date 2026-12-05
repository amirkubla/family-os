/**
 * DayCalendar — Single-day time-grid view.
 *
 * Shows a scrollable grid with:
 *   - Date navigation header (prev/next day + formatted date)
 *   - Hour labels on the left axis (07:00–21:00)
 *   - Single wide column with events as positioned colored blocks
 *   - Overlapping events rendered side-by-side
 */

import React, { useMemo, useCallback } from "react";
import { View, StyleSheet, ScrollView, Pressable, Platform } from "react-native";
import { Text, IconButton } from "react-native-paper";
import { minutesToHHMM } from "@src/utils/time";
import { dayOfWeekFromYMD } from "@src/utils/date";
import { formatDateHe } from "@src/components/DatePicker";
import { t } from "@src/i18n";
import { useFamilyEventsForDate } from "@src/store/familyEventSelectors";
import { useAllKidBlocksForDate } from "@src/store/scheduleSelectors";
import { useFamilyStore } from "@src/store/useFamilyStore";
import { C, S, R } from "@src/ui/tokens";
import { TEXT_RIGHT, RTL_ROW } from "@src/ui/rtl";
import NowIndicator, { useNowMinutes, useScrollToNow } from "./NowIndicator";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Props {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (date: string) => void;
  accentColor?: string;
  onEventPress?: (id: string, source: "event" | "block") => void;
  onSlotPress?: (date: string, startMinutes: number, endMinutes: number) => void;
  // When set, show ONLY this kid's items (see WeekCalendar). Unset = all.
  kidId?: string;
  // When set, show ONLY this member's assigned events (no schedule blocks).
  memberId?: string;
}

interface EventItem {
  id: string;
  title: string;
  color: string;
  startMinutes: number;
  endMinutes: number;
  source: "event" | "block";
  icon: string;
  location?: string;
  allDay?: boolean;
}

interface LayoutedEvent extends EventItem {
  column: number;
  totalColumns: number;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const DEFAULT_ACCENT = "#6C63FF";
const FAMILY_COLOR = "#4ECDC4";
const KID_COLOR = "#FF6B6B";
const MEMBER_COLOR = "#6C63FF";

const GRID_START_HOUR = 6;
const GRID_END_HOUR = 29;   // 29 = 24 + 5 → 5 am next day
const HOUR_HEIGHT = 60;
const TIME_LABEL_WIDTH = 44;
// +1 so the last hour label has full HOUR_HEIGHT of space and isn't clipped.
const GRID_HEIGHT = (GRID_END_HOUR - GRID_START_HOUR + 1) * HOUR_HEIGHT;

// Convert event minutes-from-midnight (0-1439) to grid minutes (360-1740).
function toGridMin(m: number): number {
  return m < GRID_START_HOUR * 60 ? m + 24 * 60 : m;
}

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function addDaysToYMD(dateStr: string, offset: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// ---------------------------------------------------------------------------
// Overlap layout (same algorithm as WeekCalendar)
// ---------------------------------------------------------------------------

function layoutEvents(events: EventItem[]): LayoutedEvent[] {
  if (events.length === 0) return [];

  const sorted = [...events].sort(
    (a, b) => a.startMinutes - b.startMinutes || a.endMinutes - b.endMinutes,
  );
  const result: LayoutedEvent[] = [];
  const columns: number[] = [];

  for (const ev of sorted) {
    let col = -1;
    for (let c = 0; c < columns.length; c++) {
      if (columns[c] <= ev.startMinutes) {
        col = c;
        break;
      }
    }
    if (col === -1) {
      col = columns.length;
      columns.push(0);
    }
    columns[col] = ev.endMinutes;
    result.push({ ...ev, column: col, totalColumns: 0 });
  }

  const groups: number[][] = [];
  for (let i = 0; i < result.length; i++) {
    let placed = false;
    for (const group of groups) {
      const overlaps = group.some((gi) => {
        const a = result[gi];
        const b = result[i];
        return a.startMinutes < b.endMinutes && b.startMinutes < a.endMinutes;
      });
      if (overlaps) {
        group.push(i);
        placed = true;
        break;
      }
    }
    if (!placed) {
      groups.push([i]);
    }
  }

  for (const group of groups) {
    const maxCol = Math.max(...group.map((i) => result[i].column)) + 1;
    for (const i of group) {
      result[i].totalColumns = maxCol;
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const SLOT_HEIGHT = HOUR_HEIGHT / 2;

export default function DayCalendar({
  selectedDate,
  onSelectDate,
  accentColor = DEFAULT_ACCENT,
  onEventPress,
  onSlotPress,
  kidId,
  memberId,
}: Props) {
  const selectedDow = dayOfWeekFromYMD(selectedDate);
  const familyEventsAll = useFamilyEventsForDate(selectedDate, selectedDow);
  const kidBlocksAll = useAllKidBlocksForDate(selectedDate, selectedDow);
  const kids = useFamilyStore((s) => s.kids);
  const familyMembers = useFamilyStore((s) => s.familyMembers);

  // Scope: a member view keeps only that member's events (no blocks); a kid
  // view keeps that kid's events/blocks; unset = all.
  const familyEvents = useMemo(
    () =>
      memberId
        ? familyEventsAll.filter(
            (e) => e.assigneeType === "member" && e.assigneeId === memberId,
          )
        : kidId
          ? familyEventsAll.filter(
              (e) => e.assigneeType === "kid" && e.assigneeId === kidId,
            )
          : familyEventsAll,
    [familyEventsAll, kidId, memberId],
  );
  const kidBlocks = useMemo(
    () =>
      memberId
        ? []
        : kidId
          ? kidBlocksAll.filter((b) => b.kidId === kidId)
          : kidBlocksAll,
    [kidBlocksAll, kidId, memberId],
  );

  const goBack = useCallback(
    () => onSelectDate(addDaysToYMD(selectedDate, -1)),
    [selectedDate, onSelectDate],
  );
  const goForward = useCallback(
    () => onSelectDate(addDaysToYMD(selectedDate, 1)),
    [selectedDate, onSelectDate],
  );

  const { allDayItems, timedItems } = useMemo(() => {
    const items: EventItem[] = [];

    // Colour an event by its assignee — the specific person's colour (so all of
    // a given kid/member's events match their own colour), falling back to the
    // generic role colour only when the person has none / is unknown.
    const eventColor = (e: { color?: string; assigneeType: string; assigneeId?: string }) => {
      // Live assignee colour wins so events follow the person's CURRENT colour;
      // a stored colour is only a stale snapshot, used as a fallback.
      if (e.assigneeType === "member")
        return familyMembers.find((m) => m.id === e.assigneeId)?.color ?? e.color ?? MEMBER_COLOR;
      if (e.assigneeType === "kid")
        return kids.find((k) => k.id === e.assigneeId)?.color ?? e.color ?? KID_COLOR;
      return e.color ?? FAMILY_COLOR;
    };

    for (const e of familyEvents) {
      const icon =
        e.assigneeType === "kid" && e.assigneeId
          ? (kids.find((k) => k.id === e.assigneeId)?.emoji ?? "👨‍👩‍👧‍👦")
          : e.assigneeType === "member" && e.assigneeId
            ? (familyMembers.find((m) => m.id === e.assigneeId)?.avatarEmoji ?? "👤")
            : "👨‍👩‍👧‍👦";
      items.push({
        id: e.id,
        title: e.title,
        color: eventColor(e),
        startMinutes: e.startMinutes,
        endMinutes: e.endMinutes,
        source: "event",
        icon,
        location: e.location,
        allDay: e.allDay,
      });
    }

    for (const b of kidBlocks) {
      const kid = kids.find((k) => k.id === b.kidId);
      items.push({
        id: b.id,
        title: b.title,
        color: b.color ?? kid?.color ?? KID_COLOR,
        startMinutes: b.startMinutes,
        endMinutes: b.endMinutes,
        source: "block",
        icon: kid?.emoji ?? "👶",
        location: b.location,
      });
    }

    return {
      allDayItems: items.filter((i) => i.allDay),
      timedItems: layoutEvents(items.filter((i) => !i.allDay)),
    };
  }, [familyEvents, kidBlocks, kids, familyMembers]);

  const hours = useMemo(() => {
    const h: number[] = [];
    for (let i = GRID_START_HOUR; i <= GRID_END_HOUR; i++) h.push(i);
    return h;
  }, []);

  // Current-time line — only when the displayed day is today, positioned at
  // the current minute (null when now falls outside the 06:00–29:00 window).
  const nowMinutes = useNowMinutes();
  // Re-derived each render (which happens ≥ once a minute via nowMinutes), so it
  // flips correctly at the midnight boundary without a stale memo.
  const nowDate = new Date();
  const isToday =
    selectedDate === `${nowDate.getFullYear()}-${pad(nowDate.getMonth() + 1)}-${pad(nowDate.getDate())}`;
  const nowTop = useMemo(() => {
    const g = toGridMin(nowMinutes);
    if (g < GRID_START_HOUR * 60 || g > GRID_END_HOUR * 60) return null;
    return ((g - GRID_START_HOUR * 60) / 60) * HOUR_HEIGHT;
  }, [nowMinutes]);
  const nowScroll = useScrollToNow(nowTop);

  return (
    <View style={styles.root}>
      {/* Header (RTL): left arrow = next day, right arrow = previous. */}
      <View style={styles.header}>
        <IconButton icon="chevron-right" size={22} onPress={goBack} />
        <Text variant="titleMedium" style={styles.dateLabel}>
          {formatDateHe(selectedDate)}
        </Text>
        <IconButton icon="chevron-left" size={22} onPress={goForward} />
      </View>

      {/* All-day band — pinned above the timed grid (not wrapped to 00:00) */}
      {allDayItems.length > 0 && (
        <View style={styles.allDayBand}>
          <Text style={styles.allDayLabel}>{t("eventModal.allDay")}</Text>
          <View style={styles.allDayChips}>
            {allDayItems.map((ev) => (
              <Pressable
                key={ev.id}
                onPress={() => onEventPress?.(ev.id, ev.source)}
                style={[styles.allDayChip, { backgroundColor: ev.color + "22", borderStartColor: ev.color }]}
              >
                <Text style={[styles.allDayChipText, { color: ev.color }]} numberOfLines={1}>
                  {ev.icon} {ev.title}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {/* Time grid. Hide the scroll indicator so the column lines up with the
          all-day band above (which sits outside the ScrollView). */}
      <ScrollView
        ref={nowScroll.ref}
        onLayout={nowScroll.onLayout}
        style={styles.gridScroll}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.gridContainer}>
          {/* Hour rows */}
          {hours.map((hour) => {
            const top = (hour - GRID_START_HOUR) * HOUR_HEIGHT;
            return (
              <View key={hour} style={[styles.hourRow, { top }]}>
                <Text style={styles.hourLabel}>{pad(hour % 24)}:00</Text>
                <View style={styles.hourLine} />
              </View>
            );
          })}

          {/* Single day column with events */}
          <View style={styles.dayColumnContainer}>
            <View style={styles.timeLabelSpacer} />
            <View style={styles.dayColumn}>
              {/* Clickable half-hour slot overlays */}
              {onSlotPress && Array.from({ length: (GRID_END_HOUR - GRID_START_HOUR) * 2 }, (_, si) => {
                const slotGridStart = (GRID_START_HOUR * 60) + (si * 30);
                const actualStart = slotGridStart >= 24 * 60 ? slotGridStart - 24 * 60 : slotGridStart;
                const actualEnd = Math.min(actualStart + 60, 24 * 60);
                return (
                  <Pressable
                    key={`slot-${si}`}
                    style={({ hovered }: any) => [
                      styles.timeSlot,
                      { top: si * SLOT_HEIGHT, height: SLOT_HEIGHT },
                      hovered && styles.timeSlotHover,
                    ]}
                    onPress={() => onSlotPress(selectedDate, actualStart, actualEnd)}
                  />
                );
              })}
              {timedItems.map((ev) => {
                const gridStart = toGridMin(ev.startMinutes);
                const gridEnd = toGridMin(ev.endMinutes);
                const clampedStart = Math.max(gridStart, GRID_START_HOUR * 60);
                const clampedEnd = Math.min(gridEnd, GRID_END_HOUR * 60);
                const top = ((clampedStart - GRID_START_HOUR * 60) / 60) * HOUR_HEIGHT;
                const height = Math.max(
                  ((clampedEnd - clampedStart) / 60) * HOUR_HEIGHT,
                  24,
                );
                const widthPercent = 100 / ev.totalColumns;
                const leftPercent = ev.column * widthPercent;

                return (
                  <Pressable
                    key={ev.id}
                    style={({ hovered }: any) => [
                      styles.eventBlock,
                      {
                        top,
                        height,
                        left: `${leftPercent}%` as any,
                        width: `${widthPercent - 1}%` as any,
                        backgroundColor: hovered ? ev.color + "40" : ev.color + "22",
                        // See WeekCalendar — logical border start side so the
                        // accent stripe lands on the visual right in RTL.
                        borderStartColor: ev.color,
                      },
                    ]}
                    onPress={() => onEventPress?.(ev.id, ev.source)}
                    {...(Platform.OS === "web"
                      ? ({ onClick: (e: any) => e.stopPropagation() } as any)
                      : {})}
                  >
                    <View style={styles.eventRow}>
                      <Text style={styles.eventIcon}>{ev.icon}</Text>
                      <View style={styles.eventInfo}>
                        <Text
                          style={[styles.eventTitle, { color: ev.color }]}
                          numberOfLines={1}
                        >
                          {ev.title}
                        </Text>
                        <Text style={styles.eventTime}>
                          {minutesToHHMM(ev.startMinutes)} – {minutesToHHMM(ev.endMinutes)}
                          {ev.location ? `  ·  ${ev.location}` : ""}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })}

              {/* Current-time line + pulse — only when viewing today. */}
              {isToday && nowTop != null && (
                <NowIndicator top={nowTop} color={accentColor} />
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  root: { paddingBottom: 4 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  dateLabel: {
    fontWeight: "700",
    color: C.textPrimary,
    textAlign: "center",
    flex: 1,
  },

  // All-day band — a row above the timed grid.
  allDayBand: {
    flexDirection: RTL_ROW,
    alignItems: "flex-start",
    gap: S.sm,
    paddingVertical: S.xs,
    marginBottom: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },
  allDayLabel: {
    width: TIME_LABEL_WIDTH,
    fontSize: 10,
    color: C.textMuted,
    textAlign: "center",
    marginTop: 4,
    writingDirection: "rtl",
  },
  allDayChips: {
    flex: 1,
    flexDirection: RTL_ROW,
    flexWrap: "wrap",
    gap: S.xs,
  },
  allDayChip: {
    borderStartWidth: 4,
    borderRadius: R.sm,
    paddingHorizontal: S.sm,
    paddingVertical: S.xs,
    ...(Platform.OS === "web" ? ({ cursor: "pointer" } as any) : {}),
  },
  allDayChipText: {
    fontSize: 12,
    fontWeight: "700",
    textAlign: TEXT_RIGHT,
    writingDirection: "rtl",
  },

  gridScroll: {
    // Taller than the week grid's 400 to compensate for the day-of-week
    // header row that the week view has and the day view doesn't — so the
    // day calendar card ends up the same height as the week card.
    height: 450,
  },
  gridContainer: {
    height: GRID_HEIGHT,
    position: "relative",
  },

  hourRow: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "flex-start",
    height: HOUR_HEIGHT,
  },
  hourLabel: {
    width: TIME_LABEL_WIDTH,
    fontSize: 10,
    color: C.textMuted,
    textAlign: "center",
    marginTop: -6,
  },
  hourLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: C.border,
  },

  dayColumnContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: GRID_HEIGHT,
    flexDirection: "row",
  },
  timeLabelSpacer: {
    width: TIME_LABEL_WIDTH,
  },
  dayColumn: {
    flex: 1,
    position: "relative",
  },

  timeSlot: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 0,
    ...(Platform.OS === "web" ? ({ cursor: "pointer" } as any) : {}),
  },
  timeSlotHover: {
    backgroundColor: "rgba(108, 99, 255, 0.06)",
  },

  // RTL: stripe on the writing-direction start (visual right in RTL).
  eventBlock: {
    position: "absolute",
    borderStartWidth: 4,
    borderRadius: R.sm,
    paddingHorizontal: S.sm,
    paddingVertical: S.xs,
    overflow: "hidden",
    marginEnd: 2,
    zIndex: 1,
    ...(Platform.OS === "web" ? ({ cursor: "pointer" } as any) : {}),
  },
  // RTL_ROW (not "row-reverse") — CLAUDE.md notes "row-reverse" double-flips
  // on web, putting the icon on the visual left. RTL_ROW = plain "row" in
  // RTL, which RN Web auto-mirrors to right-to-left so the icon sits at the
  // visual right next to the title.
  eventRow: {
    flexDirection: RTL_ROW,
    alignItems: "flex-start",
    gap: S.sm,
  },
  eventIcon: {
    fontSize: 14,
    marginTop: 1,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 13,
    fontWeight: "700",
    textAlign: TEXT_RIGHT,
    writingDirection: "rtl",
  },
  eventTime: {
    fontSize: 11,
    color: C.textSecondary,
    textAlign: TEXT_RIGHT,
    writingDirection: "rtl",
    marginTop: 1,
  },
});
