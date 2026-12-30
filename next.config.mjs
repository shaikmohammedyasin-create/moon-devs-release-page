/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: `npm run build` writes plain HTML, CSS and JS into out/, which any static host can serve.
  output: 'export',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
