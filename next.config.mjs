/** @type {import('next').NextConfig} */
const nextConfig = {
  // Imagens enviadas pelo usuário podem ser grandes; aumenta o limite do body nas rotas.
  experimental: {
    serverActions: {
      bodySizeLimit: "15mb",
    },
  },
};

export default nextConfig;
