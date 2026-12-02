import { useCallback, useEffect, useRef, useState } from "react";
import { api, type EventPostRequestOptions } from "../utils/api";
import type { EventPost, EventPostCard, Statement } from "../types";

const POST_RETRY_MS = 3000;

interface AnsweredResults {
  statements: Record<string, Statement>;
  cards: Record<string, EventPostCard>;
}

const createAnsweredResults = (): AnsweredResults => ({
  statements: {},
  cards: {},
});

const applyAnsweredResults = (
  post: EventPost,
  answeredResults: AnsweredResults,
): EventPost => ({
  ...post,
  statements: post.statements.map(
    (statement) => answeredResults.statements[statement.id] ?? statement,
  ),
  cards: post.cards.map(
    (card) => answeredResults.cards[card.id] ?? card,
  ),
});

const fetchEventPost = async (
  roomId: string,
  options: EventPostRequestOptions,
): Promise<EventPost | null> => {
  const response = await api.getEventPost(roomId, options);
  if (!response.success || !response.data) return null;
  return response.data.post;
};

export function useEventPost(
  roomId: string | null,
  { includesVoteCounts }: EventPostRequestOptions,
) {
  const [post, setPost] = useState<EventPost | null>(null);
  const roomIdRef = useRef(roomId);
  roomIdRef.current = roomId;
  const answeredResultsRef = useRef(createAnsweredResults());

  useEffect(() => {
    setPost(null);
    answeredResultsRef.current = createAnsweredResults();
    if (!roomId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = async () => {
      const loaded = await fetchEventPost(roomId, { includesVoteCounts });
      if (cancelled) return;
      if (!loaded) {
        timer = setTimeout(load, POST_RETRY_MS);
        return;
      }
      setPost(applyAnsweredResults(loaded, answeredResultsRef.current));
    };

    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [roomId, includesVoteCounts]);

  const refresh = useCallback(async (): Promise<boolean> => {
    if (!roomId) return false;
    const loaded = await fetchEventPost(roomId, { includesVoteCounts });
    if (!loaded) return false;
    if (roomIdRef.current === roomId) {
      setPost(applyAnsweredResults(loaded, answeredResultsRef.current));
    }
    return true;
  }, [roomId, includesVoteCounts]);

  const addStatement = useCallback((statement: Statement) => {
    setPost((current) =>
      current && current.room.id === statement.roomId
        ? { ...current, statements: [...current.statements, statement] }
        : current,
    );
  }, []);

  const addCard = useCallback((roomId: string, card: EventPostCard) => {
    setPost((current) =>
      current && current.room.id === roomId
        ? { ...current, cards: [...current.cards, card] }
        : current,
    );
  }, []);

  const updateStatement = useCallback((statement: Statement) => {
    answeredResultsRef.current.statements[statement.id] = statement;
    setPost((current) =>
      current && current.room.id === statement.roomId
        ? {
            ...current,
            statements: current.statements.map((shownStatement) =>
              shownStatement.id === statement.id
                ? statement
                : shownStatement,
            ),
          }
        : current,
    );
  }, []);

  const updateCard = useCallback((card: EventPostCard) => {
    answeredResultsRef.current.cards[card.id] = card;
    setPost((current) =>
      current
        ? {
            ...current,
            cards: current.cards.map((shownCard) =>
              shownCard.id === card.id ? card : shownCard,
            ),
          }
        : current,
    );
  }, []);

  return {
    post,
    refresh,
    addStatement,
    addCard,
    updateStatement,
    updateCard,
  };
}
