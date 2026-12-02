/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    outputFileTracingIncludes: {
      '/api/admin/jubilacion/anexo-3': ['./templates/**/*'],
      '/api/admin/jubilacion/anexo-4': ['./templates/**/*'],
    },
  },
};

export default nextConfig;