/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export", // هذا يسوي تصدير static
  images: {
    unoptimized: true,
  },
};

export default nextConfig;