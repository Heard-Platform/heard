// @ts-ignore
import { toast } from "sonner@2.0.3";
import { Clock, Flame } from "lucide-react";
import { Badge } from "../ui/badge";
import { cn } from "../ui/utils";
import { getTimeRemaining, ONE_WEEK_MS } from "../../utils/time";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import moment from "moment";

interface TimeLeftBadgeProps {
  endTime: number | undefined;
  createdAt: number;
  isRealtime: boolean;
  variant?: "badge" | "text" | "pill";
}

const PILL_CLASS =
  "h-[26px] rounded-full px-2.5 font-semibold cursor-pointer";
const CALM_PILL_CLASS = "inactive-bg secondary-text-strong";
const SOON_PILL_CLASS = "attention-bg attention-text";
const LAST_CALL_PILL_CLASS = "attention-solid-bg animate-pulse";

export function TimeLeftBadge({
  endTime,
  createdAt,
  isRealtime,
  variant = "badge",
}: TimeLeftBadgeProps) {
  const { t } = useTranslation(["postHeader"]);
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const effectiveEndTime = endTime || createdAt + ONE_WEEK_MS;
  const timeRemaining = getTimeRemaining(
    effectiveEndTime,
    currentTime,
  );

  if (!timeRemaining || !isRealtime) {
    return null;
  }

  const handleTap = () => {
    const humanized = moment.duration(effectiveEndTime - currentTime).humanize();
    toast(t("votingEnds", { duration: humanized }));
  };

  if (variant === "pill") {
    const isLastCall =
      timeRemaining.urgency === "high" ||
      timeRemaining.urgency === "critical";
    const isCalm = timeRemaining.urgency === "low";
    const pillClass = cn(
      PILL_CLASS,
      isCalm && CALM_PILL_CLASS,
      timeRemaining.urgency === "medium" && SOON_PILL_CLASS,
      isLastCall && LAST_CALL_PILL_CLASS,
    );
    const timeLeftText = t(isLastCall ? "lastCall" : "timeLeft", {
      time: timeRemaining.formatted,
    });

    return (
      <Badge asChild className={pillClass}>
        <button type="button" onClick={handleTap}>
          {isCalm ? <Clock /> : <Flame />}
          {timeLeftText}
        </button>
      </Badge>
    );
  } else if (variant === "text") {
    const getTextStyles = () => {
      if (timeRemaining.urgency === "critical")
        return "text-red-600 font-bold animate-pulse";
      if (timeRemaining.urgency === "high")
        return "text-orange-500 font-semibold animate-pulse";
      if (timeRemaining.urgency === "medium")
        return "text-yellow-600 font-semibold";
      return "text-muted-foreground";
    };

    return (
      <span className={`text-sm shrink-0 cursor-pointer ${getTextStyles()}`} onClick={handleTap}>
        {t("timeLeft", { time: timeRemaining.formatted })}
      </span>
    );
  } else {
    const getBadgeStyles = () => {
      if (timeRemaining.urgency === "critical")
        return "bg-red-600 animate-pulse shadow-lg shadow-red-500/50";
      if (timeRemaining.urgency === "high")
        return "bg-orange-600 animate-pulse shadow-md shadow-orange-500/30";
      if (timeRemaining.urgency === "medium")
        return "bg-yellow-600 animate-pulse";
      return "bg-green-700/70";
    };

    return (
      <Badge className={`heard-pill text-white cursor-pointer ${getBadgeStyles()}`} onClick={handleTap}>
        {timeRemaining.formatted}
      </Badge>
    );
  }
}