/**
 * Server-only access to the GitHub credential used by the content manager.
 *
 * Sveltia CMS talks to GitHub directly from the browser, so it needs a token
 * there. The admin page fetches it from /api/cms-token only after the Vercel
 * email/password gate has verified the session cookie. Keeping the value in
 * server environment variables means it never appears in the static bundle,
 * config.yml, or source control.
 */

/**
 * Read and validate the GitHub fine-grained access token from the environment.
 * @returns {string | null} Token, or `null` when missing or malformed.
 */
export function readGithubCmsToken() {
  const token = process.env.GITHUB_CMS_TOKEN?.trim();
  if (!token || token.length < 20 || token.length > 512) return null;
  // GitHub tokens are a single line of printable ASCII without spaces.
  if (/[\s\u0000-\u001f\u007f]/.test(token)) return null;
  return token;
}
