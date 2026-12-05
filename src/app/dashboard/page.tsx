import type { Metadata } from "next";
import styles from "@/components/dashboard-shell.module.css";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return <h1 className={styles.heading}>Dashboard</h1>;
}
