import { FilePenLine, Home, LogIn, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import ProfileDropdown from "@/components/kokonutui/profile-dropdown";
import { ThemeMenu } from "./theme-menu";

/* The nav bar on every page: Home, Sign in (or your account, with Manage
   entries, Sync now and a hold-to-confirm Sign out — Kokonut's Account Menu),
   and the theme menu. It replaces the header's links, whatever they were. */

function readName() {
  try {
    const prefs = JSON.parse(localStorage.getItem("korean.dashboard.v1") || "{}") || {};
    return typeof prefs.name === "string" && prefs.name.trim() ? prefs.name.trim() : "";
  } catch {
    return "";
  }
}

function useCloud() {
  const read = () => ({
    signedIn: Boolean(window.KoreanCloud?.configured && window.KoreanCloud.hasSavedSession()),
    status: window.KoreanCloud?.status().text ?? "",
    name: readName(),
  });
  const [state, setState] = useState(read);
  useEffect(() => {
    const on = () => setState(read());
    window.addEventListener("korean-cloud-status", on);
    window.addEventListener("storage", on);
    window.addEventListener("korean-cloud-sync", on);
    return () => {
      window.removeEventListener("korean-cloud-status", on);
      window.removeEventListener("storage", on);
      window.removeEventListener("korean-cloud-sync", on);
    };
  }, []);
  return state;
}

export function SiteNav({ home }: { home: string }) {
  const cloud = useCloud();
  const name = cloud.name || "You";
  return (
    <nav aria-label="Site" className="ui-nav flex items-center gap-2">
      <a className="ui-nav-button" href={home}>
        <Home aria-hidden="true" className="size-4" />
        <span className="ui-nav-label">Home</span>
      </a>
      {cloud.signedIn ? (
        <ProfileDropdown
          accounts={[{ id: "me", name, email: cloud.status && cloud.status !== "Sign in" ? cloud.status : "Signed in" }]}
          compact
          holdDuration={900}
          items={[
            { label: "Manage entries", icon: <FilePenLine className="size-4" />, href: "./manage-entries.html" },
            {
              label: "Sync now",
              icon: <RefreshCw className="size-4" />,
              onSelect: () => {
                window.KoreanCloud?.syncNow().catch(() => undefined);
              },
            },
          ]}
          onSignOut={() => {
            window.KoreanCloud?.signOut().finally(() => location.reload());
          }}
          showStatus={false}
          showTheme={false}
        />
      ) : (
        <a className="ui-nav-button" href="./login.html">
          <LogIn aria-hidden="true" className="size-4" />
          <span>Sign in</span>
        </a>
      )}
      <ThemeMenu />
    </nav>
  );
}
