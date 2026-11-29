import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // the dev badge sat on top of the pen bar when testing on the iPad
  devIndicators: false,
  // self-hosted fonts never change under the same name: cache them for a year
  async headers() {
    return [{ source: "/fonts/:file*.woff2", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
};

export default nextConfig;
