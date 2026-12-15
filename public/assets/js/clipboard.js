export async function copyText(text, clipboardProvider = () => navigator.clipboard) {
  try {
    const clipboard = clipboardProvider();
    if (!clipboard || typeof clipboard.writeText !== 'function') return false;
    await clipboard.writeText(text);
    return true;
  } catch { return false; }
}
