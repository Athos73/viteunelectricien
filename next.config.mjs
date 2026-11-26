/**
 * Les images du blog (à la une et dans les articles) sont servies par le
 * WordPress headless : `next/image` doit être autorisé à les optimiser.
 */
const wordpress = process.env.WORDPRESS_URL
  ? new URL(process.env.WORDPRESS_URL)
  : null;

/**
 * Configuration en JavaScript et non en TypeScript : sur Hostinger, la glibc
 * est trop ancienne pour le compilateur SWC natif, et Next.js ne sait pas
 * compiler un `next.config.ts` avec sa version WebAssembly.
 *
 * @type {import("next").NextConfig}
 */
const nextConfig = {
  // La base est lue par `node:sqlite` (module intégré, rien à embarquer). Le
  // fichier .db doit suivre le serveur : la règle de traçage le garde aussi
  // dans une sortie `standalone`.
  outputFileTracingIncludes: {
    "/**": ["./data/annuaire.db", "./data/annuaire.meta.json"],
  },
  // Une seule adresse publique : www renvoie vers le domaine nu, chemin et
  // paramètres conservés. Vercel le faisait côté plateforme ; sur Hostinger,
  // c'est au site de s'en charger.
  async redirects() {
    return [
      {
        source: "/:chemin*",
        has: [{ type: "host", value: "www.viteunelectricien.fr" }],
        destination: "https://viteunelectricien.fr/:chemin*",
        statusCode: 301,
      },
    ];
  },
  images: {
    remotePatterns: wordpress
      ? [
          {
            protocol: wordpress.protocol.replace(":", ""),
            hostname: wordpress.hostname,
            pathname: `${wordpress.pathname.replace(/\/$/, "")}/wp-content/uploads/**`,
          },
          // CDN d'images Jetpack (i0.wp.com…), activé par défaut chez
          // plusieurs hébergeurs WordPress.
          { protocol: "https", hostname: "*.wp.com" },
        ]
      : [],
  },
};

export default nextConfig;
