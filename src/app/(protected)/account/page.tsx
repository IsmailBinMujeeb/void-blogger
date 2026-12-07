"use client";

import { AccountSettings } from "@/components/account-settings";
import Sidebar from "@/components/sidebar";

export default function AccountSettingsPage() {
  return (
    <Sidebar>
      <AccountSettings />
    </Sidebar>
  );
}
