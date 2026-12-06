/* ------------------------------------------------------------------ */
/*  Safe `?next=` return URLs (login redirects).                        */
/*                                                                     */
/*  Pure helpers — no server imports, so both server components and    */
/*  client components (AuthForm, admin login) can use them.            */
/*                                                                     */
/*  Only same-origin relative paths are accepted: a value must start   */
/*  with "/" but not "//" (protocol-relative) and must not be an       */
/*  absolute URL. Anything else is rejected so a crafted link like     */
/*  /login?next=https://evil.example can never bounce a logged-in      */
/*  user off the store (open-redirect guard).                          */
/* ------------------------------------------------------------------ */

/** Return the `?next=` value when it is a safe same-origin path, else null. */
export function safeNextPath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

/** Build a login URL that returns to `nextPath` after a successful login. */
export function loginUrl(nextPath: string): string {
  return `/login?next=${encodeURIComponent(nextPath)}`;
}
