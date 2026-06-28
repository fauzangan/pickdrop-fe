import { TRACKING_STEPS } from "@/lib/bookings/customer";
import type { TrackingProgress as Progress } from "@/types/tracking";

// Vertical stepper over the canonical happy-path (TRACKING_STEPS). Distinct from
// the event timeline below it: this shows the booking's position along the fixed
// roadmap, the timeline shows the actual logged history.
//
// progress.currentStep is 1-based (0 = nothing reached). For a CANCELLED booking
// it reflects the furthest step reached before cancellation.
export function TrackingProgress({ progress }: { progress: Progress }) {
  const { currentStep, isCancelled } = progress;
  // A COMPLETED booking has reached its final step — mark it done (✓) rather than
  // leaving it as the in-progress "current" step.
  const completedTrip = progress.isTerminal && !isCancelled;

  return (
    <ol className="space-y-0">
      {TRACKING_STEPS.map((step, i) => {
        const stepNumber = i + 1;
        const isDone = stepNumber < currentStep || (stepNumber === currentStep && completedTrip);
        const isCurrent = stepNumber === currentStep && !completedTrip;
        const isLast = i === TRACKING_STEPS.length - 1;
        // The current step is rendered red when the booking was cancelled here.
        const cancelledHere = isCurrent && isCancelled;

        return (
          <li key={step.code} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  cancelledHere
                    ? "bg-red-500 text-white"
                    : isDone
                      ? "bg-emerald-500 text-white"
                      : isCurrent
                        ? "border-2 border-emerald-500 bg-white text-emerald-600 dark:bg-zinc-950"
                        : "border border-zinc-300 bg-white text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950"
                }`}
                aria-hidden
              >
                {cancelledHere ? "✕" : isDone ? "✓" : stepNumber}
              </span>
              {!isLast && (
                <span
                  className={`w-px flex-1 ${
                    isDone ? "bg-emerald-500" : "bg-zinc-200 dark:bg-zinc-800"
                  }`}
                />
              )}
            </div>
            <p
              className={`pb-5 text-sm ${
                cancelledHere
                  ? "font-medium text-red-600 dark:text-red-400"
                  : isCurrent
                    ? "font-semibold text-emerald-700 dark:text-emerald-400"
                    : isDone
                      ? "text-zinc-700 dark:text-zinc-300"
                      : "text-zinc-400"
              }`}
            >
              {cancelledHere ? `${step.label} · cancelled` : step.label}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
