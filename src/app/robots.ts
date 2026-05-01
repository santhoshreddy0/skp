export default function robots() {
  return {
    rules: [{ userAgent: "*", Disallow: "/" }],
    sitemap: "/sitemap.xml",
  };
}
