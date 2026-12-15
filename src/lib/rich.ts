const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Inline markup for text passed as a prop: `code`, **bold**, ((term)) for a
 * small term beside a word, and [A] [B] [C] [X] [Y] for a coloured ticket
 * letter. Everything else is escaped.
 */
export const rich = (s: string) =>
  escape(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\(\((.+?)\)\)/g, '<i class="aka">$1</i>')
    .replace(/\[([ABCXY])\]/g, '<span class="tag t$1">$1</span>');
