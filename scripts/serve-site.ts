// Serves _site/ locally. Run: bun run docs:serve
const root = new URL("../_site/", import.meta.url).pathname;
const port = Number(process.env["PORT"] ?? 4173);

Bun.serve({
  port,
  hostname: "127.0.0.1",
  fetch: async (request) => {
    const path = decodeURIComponent(new URL(request.url).pathname);
    const file = Bun.file(`${root}${path.endsWith("/") ? `${path}index.html` : path}`);
    if (path.includes("..") || !(await file.exists()))
      return new Response("Not found", { status: 404 });
    return new Response(file);
  },
});
console.log(`Docs at http://127.0.0.1:${port}/`);
