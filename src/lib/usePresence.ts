import { useCallback, useState } from "react";

/**
 * Keeps something on the page while it plays its closing animation.
 *
 * `rendered` turns true the moment `open` does, and turns false only when
 * the closing animation calls `exited()`. (This is the part of Motion's
 * AnimatePresence the site used: dialogs that fade or slide out.)
 */
export function usePresence(open: boolean) {
  const [lingering, setLingering] = useState(open);
  // Derived from the previous render (React's "adjust state when a prop
  // changes" pattern): an open element stays mounted until it has exited.
  if (open && !lingering) setLingering(true);
  const exited = useCallback(() => setLingering(false), []);
  return { rendered: open || lingering, exited };
}
