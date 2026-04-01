"use client";

import { useState, useEffect, useCallback } from "react";
import { User } from "@/lib/types";

// BUG: unused imports
import { redirect } from "next/navigation";
import Link from "next/link";

// BUG: unused function
function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// BUG: another unused function
function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", bio: "" });

  useEffect(() => {
    // BUG: direct fetch in component - no API client abstraction
    const loadProfile = async () => {
      const res = await fetch("/api/profile");
      const data = await res.json();
      setUser(data.user);
      setFormData({
        name: data.user.name,
        email: data.user.email,
        bio: data.user.bio || "",
      });
      setLoading(false);
    };
    loadProfile();
  }, []);

  // BUG: file upload with no validation - accepts any file type and size
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    // Show preview immediately
    const reader = new FileReader();
    reader.onload = (event) => {
      setAvatarPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload directly - no type/size check
    const formData = new FormData();
    formData.append("avatar", file);

    const res = await fetch("/api/profile/avatar", {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      setUser((prev) => (prev ? { ...prev, avatar: data.url } : null));
    }

    setUploading(false);
  };

  const handleSaveProfile = async () => {
    // BUG: direct fetch, no validation, no error handling
    await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    setEditMode(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">User not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile</h1>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          {/* Avatar Section */}
          <div className="flex items-center gap-6 mb-6 pb-6 border-b border-gray-100">
            <div className="relative">
              <img
                src={avatarPreview || user.avatar || "/default-avatar.png"}
                alt={user.name}
                className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
              />
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white" />
                </div>
              )}
            </div>
            <div>
              <h2 className="text-lg font-semibold">{user.name}</h2>
              <p className="text-sm text-gray-500">{user.email}</p>
              <label className="mt-2 inline-block px-3 py-1.5 text-xs font-medium text-primary-600 bg-primary-50 rounded-md cursor-pointer hover:bg-primary-100">
                {uploading ? "Uploading..." : "Change Avatar"}
                <input
                  type="file"
                  className="hidden"
                  onChange={handleAvatarUpload}
                  disabled={uploading}
                  /* BUG: No accept attribute to restrict file types */
                />
              </label>
            </div>
          </div>

          {/* Profile Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              {editMode ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{user.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              {editMode ? (
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{user.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bio
              </label>
              {editMode ? (
                <textarea
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{formData.bio || "No bio yet"}</p>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              {editMode ? (
                <>
                  <button
                    onClick={handleSaveProfile}
                    className="px-4 py-2 bg-primary-600 text-white rounded-md text-sm hover:bg-primary-700"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => setEditMode(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setEditMode(true)}
                  className="px-4 py-2 bg-primary-600 text-white rounded-md text-sm hover:bg-primary-700"
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="mt-6 bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Account Information</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Role</span>
              <p className="font-medium capitalize">{user.role}</p>
            </div>
            <div>
              <span className="text-gray-500">Member Since</span>
              <p className="font-medium">{new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <span className="text-gray-500">User ID</span>
              <p className="font-medium font-mono text-xs">{user.id}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
