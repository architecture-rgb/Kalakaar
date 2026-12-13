import { Suspense } from "react";
import { io } from "next/cache";
import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";

async function CopyrightYear() {
  await io();
  return <>{new Date().getFullYear()}</>;
}

export async function SiteFooter() {
  const t = await getTranslations("footer");

  return (
    <footer className="border-t border-charcoal/15 bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-charcoal/70 md:flex-row md:items-center md:justify-between md:px-8">
        <p>
          © <Suspense fallback={null}>
            <CopyrightYear />
          </Suspense>{" "}
          {siteConfig.name} · {siteConfig.architect.name}
        </p>
        <p>{t("rights")}</p>
      </div>
    </footer>
  );
}
