import "@fontsource/noto-sans-kr/400.css";
import "@fontsource/noto-sans-kr/500.css";
import "@fontsource/noto-sans-kr/700.css";
import "@fontsource/noto-sans-kr/900.css";
import "./globals.css";
import TopBar from "@/components/TopBar";
import { profile } from "@/content/site";

export const metadata = {
  title: { default: `${profile.nameKo} | ${profile.nameEn}`, template: `%s | ${profile.nameKo}` },
  description: profile.intro,
  openGraph: { title: `${profile.nameKo} | ${profile.lab}`, description: profile.intro },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <TopBar />
        <main>{children}</main>
        <footer className="footer">
          © {new Date().getFullYear()} {profile.nameEn}, {profile.lab}, Hanyang University ERICA.
          <br />
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </footer>
      </body>
    </html>
  );
}
