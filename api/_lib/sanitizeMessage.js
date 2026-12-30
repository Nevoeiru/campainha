export default function sanitizeMessage(input, maxLength = 160) {
  if (typeof input !== 'string') {
    return '';
  }

  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}
