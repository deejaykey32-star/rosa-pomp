import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { NovenaState, RosaryLanguage, RosaryPartId } from '../types/rosary';
import { LANGUAGE_PACKS, PART_ORDER } from '../data/rosaryData';

interface NovenaTrackerProps {
  language: RosaryLanguage;
  novena: NovenaState;
  onUpdateNovena: (updater: (prev: NovenaState) => NovenaState) => void;
  onOpenPartForPrayer: (part: RosaryPartId) => void;
}

export const NovenaTracker: React.FC<NovenaTrackerProps> = ({
  language,
  novena,
  onUpdateNovena,
  onOpenPartForPrayer,
}) => {
  const pack = LANGUAGE_PACKS[language];
  const [invocationCount, setInvocationCount] = useState<number>(0);

  const day = novena.currentDay;
  const isPetition = day <= 27;
  const phaseTitle = isPetition
    ? pack.novena.petitionPhase
    : pack.novena.thanksgivingPhase;
  const phaseRange = isPetition
    ? pack.novena.petitionRange
    : pack.novena.thanksgivingRange;
  const daysRemainingTotal = Math.max(0, 54 - day);
  const daysRemainingPhase = isPetition ? 27 - day : 54 - day;
  const completedCount = novena.completedDays.length;
  const dayPartsDone = novena.completedPartsByDay[day] || [];
  const isCurrentDayCompleted = novena.completedDays.includes(day);

  const closingTitle = isPetition
    ? pack.prayerTexts.pompeianPetitionTitle
    : pack.prayerTexts.pompeianThanksgivingTitle;
  const closingText = isPetition
    ? pack.prayerTexts.pompeianPetitionText
    : pack.prayerTexts.pompeianThanksgivingText;

  const setDay = (nextDay: number) => {
    const clamped = Math.min(54, Math.max(1, nextDay));
    setInvocationCount(0);
    onUpdateNovena((prev) => ({ ...prev, currentDay: clamped }));
  };

  const syncFromStartDate = () => {
    if (!novena.startDate) return;
    const start = new Date(`${novena.startDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    setDay(Math.min(54, Math.max(1, diffDays)));
  };

  const togglePartForCurrentDay = (part: RosaryPartId) => {
    onUpdateNovena((prev) => {
      const existing = prev.completedPartsByDay[prev.currentDay] || [];
      const nextParts = existing.includes(part)
        ? existing.filter((p) => p !== part)
        : [...existing, part];

      const shouldAutoComplete = nextParts.length === PART_ORDER.length;
      const nextCompletedDays =
        shouldAutoComplete && !prev.completedDays.includes(prev.currentDay)
          ? [...prev.completedDays, prev.currentDay]
          : prev.completedDays;

      return {
        ...prev,
        completedPartsByDay: {
          ...prev.completedPartsByDay,
          [prev.currentDay]: nextParts,
        },
        completedDays: nextCompletedDays,
      };
    });
  };

  const toggleCurrentDayCompleted = () => {
    onUpdateNovena((prev) => {
      const exists = prev.completedDays.includes(prev.currentDay);
      return {
        ...prev,
        completedDays: exists
          ? prev.completedDays.filter((d) => d !== prev.currentDay)
          : [...prev.completedDays, prev.currentDay],
      };
    });
  };

  const handleResetNovena = () => {
    const todayIso = new Date().toISOString().slice(0, 10);
    setInvocationCount(0);
    onUpdateNovena(() => ({
      startDate: todayIso,
      currentDay: 1,
      intention: '',
      completedPartsByDay: {},
      completedDays: [],
    }));
  };

  return (
    <div className="space-y-8">
      {/* Editorial Header + Unboxed 4-column KPI strip */}
      <div className="space-y-6 border-b border-stone-200 dark:border-stone-800 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-100">
              {pack.novena.title}
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400">
              {pack.novena.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetNovena}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {pack.novena.resetNovena}
          </button>
        </div>

        {/* 4-column KPI strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
          <div>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {pack.novena.dayLabel}
            </p>
            <p className="font-mono text-3xl font-semibold text-stone-900 dark:text-stone-100 tabular-nums mt-1">
              {day} <span className="text-base font-normal text-stone-500">/ 54</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-stone-500 dark:text-stone-400">{phaseRange}</p>
            <p className="font-serif text-2xl font-semibold text-amber-800 dark:text-amber-400 mt-1">
              {phaseTitle}
            </p>
          </div>
          <div>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {pack.novena.daysRemainingPhase}
            </p>
            <p className="font-mono text-3xl font-semibold text-stone-900 dark:text-stone-100 tabular-nums mt-1">
              {daysRemainingPhase}
            </p>
          </div>
          <div>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {pack.novena.daysRemainingTotal}
            </p>
            <p className="font-mono text-3xl font-semibold text-stone-900 dark:text-stone-100 tabular-nums mt-1">
              {daysRemainingTotal}{' '}
              <span className="text-xs font-sans font-normal text-stone-500">
                ({completedCount}/54 ✓)
              </span>
            </p>
          </div>
        </div>

        {/* 54-day progress bar with Day 27/28 phase threshold marker */}
        <div className="space-y-1.5">
          <div className="relative h-2.5 w-full rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
            <div
              className="h-full bg-amber-700 dark:bg-amber-400 transition-all duration-300"
              style={{ width: `${(day / 54) * 100}%` }}
            />
            <div
              className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-stone-900/40 dark:bg-white/40"
              aria-hidden="true"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 font-mono tabular-nums">
            <span>1 · {pack.novena.petitionPhase}</span>
            <span>27 → 28</span>
            <span>{pack.novena.thanksgivingPhase} · 54</span>
          </div>
        </div>
      </div>

      {/* Main 2-column Novena Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: 54-day interactive grids + Intention & Date */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active day controls */}
          <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDay(day - 1)}
                  disabled={day <= 1}
                  className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  {pack.novena.prevDay}
                </button>
                <button
                  type="button"
                  onClick={() => setDay(day + 1)}
                  disabled={day >= 54}
                  className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  {pack.novena.nextDay}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={toggleCurrentDayCompleted}
                className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCurrentDayCompleted
                    ? 'bg-emerald-800 text-white dark:bg-emerald-500 dark:text-stone-950'
                    : 'bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400'
                }`}
              >
                <Check className="w-4 h-4" />
                {isCurrentDayCompleted ? pack.novena.dayCompleted : pack.novena.completeDay}
              </button>
            </div>

            {/* Phase 1: Days 1–27 */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-800 dark:text-stone-200">
                  {pack.novena.petitionRange}
                </span>
                <span className="font-mono text-stone-500 dark:text-stone-400 tabular-nums">
                  {novena.completedDays.filter((d) => d <= 27).length} / 27
                </span>
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-9 gap-2 sm:gap-1.5">
                {Array.from({ length: 27 }, (_, i) => i + 1).map((d) => {
                  const done = novena.completedDays.includes(d);
                  const partial = (novena.completedPartsByDay[d] || []).length;
                  const active = d === day;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDay(d)}
                      className={`min-h-[44px] sm:h-10 rounded-xl sm:rounded-lg font-mono text-xs font-semibold tabular-nums flex flex-col items-center justify-center border transition-colors cursor-pointer ${
                        done
                          ? 'bg-amber-700 text-white border-amber-700 dark:bg-amber-500 dark:text-stone-950 dark:border-amber-500'
                          : active
                          ? 'bg-stone-900 text-white border-stone-900 dark:bg-stone-100 dark:text-stone-950 dark:border-stone-100'
                          : 'bg-stone-50 dark:bg-stone-950/60 text-stone-800 dark:text-stone-200 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
                      } ${active ? 'ring-2 ring-offset-2 ring-amber-700 dark:ring-amber-400 dark:ring-offset-stone-900' : ''}`}
                    >
                      <span>{d}</span>
                      {!done && partial > 0 && (
                        <span className="text-[9px] leading-none opacity-75">{partial}/5</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Phase 2: Days 28–54 */}
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-800 dark:text-stone-200">
                  {pack.novena.thanksgivingRange}
                </span>
                <span className="font-mono text-stone-500 dark:text-stone-400 tabular-nums">
                  {novena.completedDays.filter((d) => d >= 28).length} / 27
                </span>
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-9 gap-2 sm:gap-1.5">
                {Array.from({ length: 27 }, (_, i) => i + 28).map((d) => {
                  const done = novena.completedDays.includes(d);
                  const partial = (novena.completedPartsByDay[d] || []).length;
                  const active = d === day;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDay(d)}
                      className={`min-h-[44px] sm:h-10 rounded-xl sm:rounded-lg font-mono text-xs font-semibold tabular-nums flex flex-col items-center justify-center border transition-colors cursor-pointer ${
                        done
                          ? 'bg-emerald-800 text-white border-emerald-800 dark:bg-emerald-500 dark:text-stone-950 dark:border-emerald-500'
                          : active
                          ? 'bg-stone-900 text-white border-stone-900 dark:bg-stone-100 dark:text-stone-950 dark:border-stone-100'
                          : 'bg-stone-50 dark:bg-stone-950/60 text-stone-800 dark:text-stone-200 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
                      } ${active ? 'ring-2 ring-offset-2 ring-amber-700 dark:ring-amber-400 dark:ring-offset-stone-900' : ''}`}
                    >
                      <span>{d}</span>
                      {!done && partial > 0 && (
                        <span className="text-[9px] leading-none opacity-75">{partial}/5</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Start date & Personal Intention */}
          <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="novena-start-date"
                  className="block text-xs font-medium text-stone-600 dark:text-stone-400"
                >
                  {pack.novena.startDateLabel}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    id="novena-start-date"
                    type="date"
                    value={novena.startDate}
                    onChange={(e) =>
                      onUpdateNovena((prev) => ({ ...prev, startDate: e.target.value }))
                    }
                    className="min-h-[44px] px-3 py-2 rounded-xl text-base sm:text-sm font-mono bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100"
                  />
                  <button
                    type="button"
                    onClick={syncFromStartDate}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    {pack.novena.syncDateButton}
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="novena-intention"
                className="block text-xs font-medium text-stone-600 dark:text-stone-400"
              >
                {pack.novena.intentionLabel}
              </label>
              <textarea
                id="novena-intention"
                rows={3}
                value={novena.intention}
                onChange={(e) =>
                  onUpdateNovena((prev) => ({ ...prev, intention: e.target.value }))
                }
                placeholder={pack.novena.intentionPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Right column: 5 Parts Daily Checklist + Automatic Pompeian Closing Prayer */}
        <div className="lg:col-span-5 space-y-6">
          {/* 5 Parts Checklist */}
          <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-200 dark:border-stone-800">
              <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
                {pack.novena.dailyPartsTitle} ({pack.novena.dayLabel} {day})
              </h3>
              <span className="font-mono text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                {dayPartsDone.length} / 5
              </span>
            </div>

            <div className="divide-y divide-stone-100 dark:divide-stone-800/80">
              {PART_ORDER.map((partId) => {
                const done = dayPartsDone.includes(partId);
                return (
                  <div
                    key={partId}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => togglePartForCurrentDay(partId)}
                      className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer group"
                    >
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                          done
                            ? 'bg-emerald-700 border-emerald-700 text-white dark:bg-emerald-500 dark:border-emerald-500 dark:text-stone-950'
                            : 'border-stone-300 dark:border-stone-600 group-hover:border-amber-700'
                        }`}
                      >
                        {done && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            done
                              ? 'line-through text-stone-400 dark:text-stone-500'
                              : 'text-stone-900 dark:text-stone-100'
                          }`}
                        >
                          {pack.parts[partId].name}
                        </p>
                        <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                          {pack.parts[partId].subtitle}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenPartForPrayer(partId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-amber-900 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {pack.novena.prayNow}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Integrated Pompeian Closing Prayer Card (Auto-Switches at Day 28) */}
          <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-amber-800 dark:text-amber-400">
                {pack.novena.dayLabel} {day} {pack.novena.ofDays} · {phaseTitle}
              </p>
              <h3 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">
                {closingTitle}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {pack.novena.autoPhaseNote}
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-stone-200 dark:border-stone-800 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
              <div>
                <p className="text-xs font-semibold text-stone-500 dark:text-stone-400 mb-1">
                  {pack.prayerTitles.subTuum}
                </p>
                <p>{pack.prayerTexts.subTuum}</p>
              </div>

              <div className="pt-2">
                <p className="font-serif text-lg leading-relaxed text-stone-900 dark:text-stone-100">
                  {closingText}
                </p>
              </div>

              {/* Threefold Invocation Interactive Counter */}
              <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
                    {pack.prayerTitles.tripleInvocation}
                  </span>
                  <span className="font-mono text-xs font-semibold text-amber-800 dark:text-amber-400 tabular-nums">
                    {invocationCount} / 3
                  </span>
                </div>
                <p className="font-serif italic text-lg text-stone-900 dark:text-stone-100">
                  „{pack.prayerTexts.tripleInvocationText}”
                </p>
                <button
                  type="button"
                  onClick={() => setInvocationCount((c) => (c >= 3 ? 0 : c + 1))}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                >
                  {pack.controls.invocationTap} ({invocationCount}/3)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
