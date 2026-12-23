/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  // Render metadata (manifest, icons) in the first HTML response so browsers detect the installable web app
  htmlLimitedBots: /.*/,
  async headers() {
    const downloads = [
      { file: 'MedNexa-Setup.exe', type: 'application/octet-stream' },
      { file: 'MedNexa.msi', type: 'application/octet-stream' },
      { file: 'MedNexa-Android.apk', type: 'application/vnd.android.package-archive' },
    ];
    return downloads.map(({ file, type }) => ({
      source: `/downloads/${file}`,
      headers: [
        { key: 'Content-Type', value: type },
        { key: 'Content-Disposition', value: `attachment; filename="${file}"` },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
      ],
    }));
  },
};
export default nextConfig;
