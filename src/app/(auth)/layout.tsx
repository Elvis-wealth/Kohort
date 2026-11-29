import Link from "next/link";
import type { ReactNode } from "react";
import { PageContainer } from "@/components/page-container";
import styles from "./auth.module.css";

export default function AuthLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className={styles.shell}>
      <PageContainer size="auth" as="main">
        <div className={styles.inner}>
          <Link href="/" className={styles.logo}>
            Kohorts
          </Link>
          {children}
        </div>
      </PageContainer>
    </div>
  );
}
