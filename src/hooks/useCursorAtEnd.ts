import { useEffect, type RefObject } from "react";

export function useCursorAtEnd(
  textareaRef: RefObject<HTMLTextAreaElement | null>,
) {
  useEffect(() => {
    const textLength = textareaRef.current?.value.length ?? 0;
    textareaRef.current?.setSelectionRange(textLength, textLength);
  }, []);
}
