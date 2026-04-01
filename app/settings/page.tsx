"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SettingsForm } from "@/components/SettingsForm";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  timezone: string;
  language: string;
  theme: "light" | "dark" | "system";
}

interface NotificationPrefs {
  emailNotifications: boolean;
  pushNotifications: boolean;
  weeklyDigest: boolean;
  mentionAlerts: boolean;
  taskUpdates: boolean;
  projectInvites: boolean;
}

interface TeamSettings {
  teamName: string;
  teamSlug: string;
  defaultRole: string;
  autoApproveMembers: boolean;
}

// BUG: God component - 300+ lines doing everything
export default function SettingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // BUG: user email visible in URL via searchParams
  const userEmail = searchParams.get("email") || "";

  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile>({
    id: "",
    name: "",
    email: "",
    avatar: "",
    bio: "",
    timezone: "UTC",
    language: "en",
    theme: "system",
  });

  const [notifications, setNotifications] = useState<NotificationPrefs>({
    emailNotifications: true,
    pushNotifications: false,
    weeklyDigest: true,
    mentionAlerts: true,
    taskUpdates: true,
    projectInvites: true,
  });

  const [teamSettings, setTeamSettings] = useState<TeamSettings>({
    teamName: "",
    teamSlug: "",
    defaultRole: "member",
    autoApproveMembers: false,
  });

  const [dangerZone, setDangerZone] = useState({
    confirmDelete: "",
    showDeleteModal: false,
  });

  // BUG: fetches on every state change - no dependency array
  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        setProfile(data.profile);
        setNotifications(data.notifications);
        setTeamSettings(data.team);
      } catch (err) {
        setError("Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  });

  const handleProfileSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/settings/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!res.ok) throw new Error("Failed to save");
      setSuccess("Profile updated successfully");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const handleNotificationSave = async () => {
    setSaving(true);
    try {
      await fetch("/api/settings/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(notifications),
      });
      setSuccess("Notification preferences saved");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError("Failed to save notifications");
    } finally {
      setSaving(false);
    }
  };

  const handleTeamSave = async () => {
    setSaving(true);
    try {
      await fetch("/api/settings/team", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(teamSettings),
      });
      setSuccess("Team settings saved");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError("Failed to save team settings");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (dangerZone.confirmDelete !== "DELETE") return;
    try {
      await fetch("/api/account", { method: "DELETE" });
      router.push("/");
    } catch (err) {
      setError("Failed to delete account");
    }
  };

  const handleExportData = async () => {
    const res = await fetch("/api/settings/export");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "taskflow-data-export.json";
    a.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  const TABS = [
    { id: "profile", label: "Profile" },
    { id: "notifications", label: "Notifications" },
    { id: "team", label: "Team" },
    { id: "danger", label: "Danger Zone" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
            {success}
          </div>
        )}

        <div className="flex gap-1 border-b border-gray-200 mb-6">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-primary-600 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "profile" && (
          <SettingsForm
            data={profile}
            onChange={setProfile}
            onSave={handleProfileSave}
            saving={saving}
          />
        )}

        {activeTab === "notifications" && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold mb-4">Notification Preferences</h2>
            {Object.entries(notifications).map(([key, value]) => (
              <label key={key} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                <span className="text-sm text-gray-700 capitalize">
                  {key.replace(/([A-Z])/g, " $1").trim()}
                </span>
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(e) =>
                    setNotifications({ ...notifications, [key]: e.target.checked })
                  }
                  className="rounded border-gray-300"
                />
              </label>
            ))}
            <button
              onClick={handleNotificationSave}
              disabled={saving}
              className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-md text-sm hover:bg-primary-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Preferences"}
            </button>
          </div>
        )}

        {activeTab === "team" && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold mb-4">Team Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Team Name</label>
                <input
                  type="text"
                  value={teamSettings.teamName}
                  onChange={(e) => setTeamSettings({ ...teamSettings, teamName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Team Slug</label>
                <input
                  type="text"
                  value={teamSettings.teamSlug}
                  onChange={(e) => setTeamSettings({ ...teamSettings, teamSlug: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={teamSettings.autoApproveMembers}
                  onChange={(e) =>
                    setTeamSettings({ ...teamSettings, autoApproveMembers: e.target.checked })
                  }
                  className="rounded border-gray-300"
                />
                Auto-approve new members
              </label>
              <button
                onClick={handleTeamSave}
                disabled={saving}
                className="px-4 py-2 bg-primary-600 text-white rounded-md text-sm hover:bg-primary-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Team Settings"}
              </button>
            </div>
          </div>
        )}

        {activeTab === "danger" && (
          <div className="bg-white rounded-lg border border-red-200 p-6">
            <h2 className="text-lg font-semibold text-red-600 mb-4">Danger Zone</h2>
            <div className="space-y-4">
              <button
                onClick={handleExportData}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-50"
              >
                Export All Data
              </button>
              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600 mb-3">
                  Permanently delete your account and all associated data. This action cannot be undone.
                </p>
                <input
                  type="text"
                  placeholder="Type DELETE to confirm"
                  value={dangerZone.confirmDelete}
                  onChange={(e) =>
                    setDangerZone({ ...dangerZone, confirmDelete: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-red-300 rounded-md text-sm mb-3"
                />
                <button
                  onClick={handleDeleteAccount}
                  disabled={dangerZone.confirmDelete !== "DELETE"}
                  className="px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
