/** Public-asset URL helper. Vite supplies `/GroceryRun/` on GitHub Pages. */
export const BASE = import.meta.env.BASE_URL;

export const asset = (path: string) => `${BASE}${path.replace(/^\/+/, '')}`;
