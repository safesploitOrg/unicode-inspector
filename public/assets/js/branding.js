// The target repository was not accessible during this source-only beta build.
// Owner must verify repository identity/visibility and set verified true before enabling its public link.
export const REPOSITORY = Object.freeze({ url: 'https://github.com/safesploitOrg/unicode-inspector', verified: false });
export function renderBranding(documentRef, date = new Date()) {
  const year = documentRef.getElementById('year');
  if (year) year.textContent = String(date.getFullYear());
  const footer = documentRef.getElementById('repository-link');
  if (footer && REPOSITORY.verified) {
    const link = documentRef.createElement('a');
    link.href = REPOSITORY.url;
    link.textContent = 'GitHub';
    link.setAttribute('aria-label', 'Unicode Inspector source repository on GitHub');
    footer.replaceWith(link);
  }
}
