import { useEffect } from "react";
import { motion } from "motion/react";
import { Card } from "../ui/card";
import { VotesDrawer } from "./VotesDrawer";
import type { EventLink, Statement, VoteType } from "../../types";
import { LiveHighlights, buildLiveHighlights } from "./LiveHighlights";
import { api } from "../../utils/api";

interface InProgressResultsProps {
  statements: Statement[];
  debateTitle: string;
  roomId?: string;
  isAnonymous?: boolean;
  eventLink?: EventLink;
  onFollowDiscussion?: () => void;
  onChangeVote: (
    statementId: string,
    newVote: VoteType,
  ) => Promise<void>;
}

export function InProgressResults({
  statements,
  debateTitle,
  roomId,
  isAnonymous,
  eventLink,
  onFollowDiscussion,
  onChangeVote,
}: InProgressResultsProps) {
  const showVerifyPrompt = isAnonymous && !!onFollowDiscussion;

  useEffect(() => {
    if (showVerifyPrompt) {
      api.trackEvent("verify_human_shown", roomId);
    }
  }, [showVerifyPrompt, roomId]);

  const handleVerifyClick = () => {
    api.trackEvent("verify_human_clicked", roomId);
    onFollowDiscussion?.();
  };

  const handleEventLinkClick = () => {
    api.trackEvent("event_results_link_tapped", roomId);
  };
  const totalVotes = statements.reduce(
    (sum, s) => sum + s.agrees + s.superAgrees + s.disagrees + s.passes,
    0,
  );

  const highlights = buildLiveHighlights(statements);

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5, type: "spring" }}
      className="relative"
      style={{ zIndex: 1 }}
    >
      <Card className="p-3 md:p-4 bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 border-2 border-orange-300 overflow-hidden relative">
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-yellow-200/20 to-orange-200/20"
          animate={{
            x: ["-100%", "100%"],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        <div className="relative z-10">
          <motion.div
            className="flex flex-row items-center justify-between gap-2 mb-4"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            <h3 className="flex items-center gap-1.5 md:gap-2 text-base sm:text-lg md:text-2xl">
              <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                <span className="hidden sm:inline">
                  ⚡ VOTING IN PROGRESS! ⚡
                </span>
                <span className="sm:hidden">⚡ LIVE! ⚡</span>
              </span>
            </h3>
            <VotesDrawer
              statements={statements}
              debateTitle={debateTitle}
              onChangeVote={onChangeVote}
            />
          </motion.div>

          <div className="mb-4">
            <LiveHighlights highlights={highlights} />

            {highlights.length === 0 && (
              <p className="text-xs sm:text-sm text-center text-muted-foreground py-2">
                Waiting for the first decisive votes…
              </p>
            )}
          </div>

          {showVerifyPrompt && (
            <motion.button
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="w-full mt-4 py-3 px-6 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 text-white rounded-xl font-bold text-lg shadow-lg relative overflow-hidden"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleVerifyClick}
            >
              <motion.div
                className="absolute inset-0 bg-white/30"
                animate={{
                  x: ["-100%", "200%"],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
              <motion.span
                className="relative z-10 flex flex-col items-center justify-center gap-0.5"
                animate={{
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                }}
              >
                <span>Verify you're human</span>
                <span className="text-xs font-normal opacity-80">
                  and not a monkey 🙈
                </span>
              </motion.span>
            </motion.button>
          )}

          {showVerifyPrompt && (
            <p className="text-xs text-center text-muted-foreground mt-1">
              Takes 30 seconds and one SMS
            </p>
          )}

          {eventLink && (
            <motion.a
              href={eventLink.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleEventLinkClick}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, scale: [1, 1.05, 1] }}
              transition={{
                opacity: { delay: 0.6 },
                scale: { duration: 2, repeat: Infinity },
              }}
              className="mt-3 md:mt-4 block text-center text-sm sm:text-base underline underline-offset-4 attention-text"
            >
              🎤 {eventLink.label}
            </motion.a>
          )}

          {!eventLink && !showVerifyPrompt && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-3 md:mt-4 text-center"
            >
              <motion.p
                className="text-xs sm:text-sm text-orange-700 font-medium"
                animate={{
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              >
                {totalVotes === 0
                  ? "🎯 Waiting for votes to roll in..."
                  : totalVotes < 100
                    ? "🔥 The race is heating up!"
                    : totalVotes < 250
                      ? "⚡ Votes are pouring in!"
                      : "💥 Epic vote-fest in progress!"}
              </motion.p>
            </motion.div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}