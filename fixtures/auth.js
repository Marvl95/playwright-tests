// Where the `setup` project writes the authenticated session and where the
// `userGaragePage` fixture reads it back from (kept out of git via .gitignore).
export const STORAGE_STATE = 'playwright/.auth/user.json';

// Contexts created manually via browser.newContext() do NOT inherit the
// project-level `use` options, so we re-supply the base URL and the HTTP
// basic-auth gate the qauto app sits behind.
export const authContextOptions = () => ({
  baseURL: process.env.BASE_URL,
  httpCredentials: {
    username: process.env.HTTP_USERNAME || '',
    password: process.env.HTTP_PASSWORD || '',
  },
});
