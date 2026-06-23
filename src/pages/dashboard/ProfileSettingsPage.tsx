import React, { useEffect, useState } from 'react'
import api from '../../api/axios'

interface UserProfile {
  userId: string
  userName: string
  email: string
  bio: string
  profilePictureUrl: string
  gitHubUrl: string
  totalToolsUploaded: number
}

interface UserProfileUpdateRequest {
  bio: string
  profilePictureUrl: string
  gitHubUrl: string
}

interface PasswordUpdateRequest {
  currentPassword: string
  newPassword: string
}

interface ApiFieldErrors {
  [field: string]: string
}

type StatusMessage = {
  type: 'success' | 'error'
  text: string
} | null

export default function ProfileSettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [profileForm, setProfileForm] = useState<UserProfileUpdateRequest>({
    bio: '',
    profilePictureUrl: '',
    gitHubUrl: '',
  })
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  })
  const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({})
  const [statusMessage, setStatusMessage] = useState<StatusMessage>(null)
  const [loadingProfile, setLoadingProfile] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  useEffect(() => {
    const loadProfile = async () => {
      setLoadingProfile(true)
      setStatusMessage(null)
      try {
        const response = await api.get<UserProfile>('/users/me')
        const userData = response.data
        setProfile(userData)
        setProfileForm({
          bio: userData.bio ?? '',
          profilePictureUrl: userData.profilePictureUrl ?? '',
          gitHubUrl: userData.gitHubUrl ?? '',
        })
      } catch (error: any) {
        console.error('Failed to fetch current user:', error.response?.data ?? error)
        setStatusMessage({
          type: 'error',
          text: error.response?.data?.message || 'Unable to load your profile. Please refresh.',
        })
      } finally {
        setLoadingProfile(false)
      }
    }

    loadProfile()
  }, [])

  const normalizeApiErrors = (payload: any): ApiFieldErrors => {
    if (!payload) return {}

    if (typeof payload === 'object' && !Array.isArray(payload)) {
      const errors: ApiFieldErrors = {}
      if (payload.errors && typeof payload.errors === 'object') {
        for (const key of Object.keys(payload.errors)) {
          const value = payload.errors[key]
          errors[key] = Array.isArray(value) ? value.join(' ') : String(value)
        }
        return errors
      }

      for (const key of Object.keys(payload)) {
        const value = payload[key]
        if (typeof value === 'string' || Array.isArray(value)) {
          errors[key] = Array.isArray(value) ? value.join(' ') : String(value)
        }
      }
      return errors
    }

    return {}
  }

  const handleProfileSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSavingProfile(true)
    setFieldErrors({})
    setStatusMessage(null)

    const payload: UserProfileUpdateRequest = {
      bio: profileForm.bio,
      profilePictureUrl: profileForm.profilePictureUrl,
      gitHubUrl: profileForm.gitHubUrl,
    }

    try {
      const response = await api.put<UserProfile>('/users/me', payload)
      setProfile(response.data)
      setProfileForm({
        bio: response.data.bio ?? '',
        profilePictureUrl: response.data.profilePictureUrl ?? '',
        gitHubUrl: response.data.gitHubUrl ?? '',
      })
      setStatusMessage({ type: 'success', text: 'Profile updated successfully.' })
    } catch (error: any) {
      console.error('Profile update failed:', error.response?.data ?? error)
      const validationErrors =
        error.response?.status === 422 ? normalizeApiErrors(error.response.data) : {}
      setFieldErrors(validationErrors)
      setStatusMessage({
        type: 'error',
        text:
          error.response?.data?.message ||
          'Failed to update profile. Check the fields and try again.',
      })
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSavingPassword(true)
    setFieldErrors({})
    setStatusMessage(null)

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setFieldErrors({
        confirmNewPassword: 'Passwords do not match.',
      })
      setStatusMessage({
        type: 'error',
        text: 'Please make sure new password and confirmation match.',
      })
      setSavingPassword(false)
      return
    }

    const payload: PasswordUpdateRequest = {
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
    }

    try {
      await api.put('/users/me/password', payload)
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      })
      setStatusMessage({ type: 'success', text: 'Password updated successfully.' })
    } catch (error: any) {
      console.error('Password update failed:', error.response?.data ?? error)
      const validationErrors =
        error.response?.status === 422 ? normalizeApiErrors(error.response.data) : {}
      setFieldErrors(validationErrors)
      setStatusMessage({
        type: 'error',
        text:
          error.response?.data?.message ||
          'Unable to change password. Review the inputs and try again.',
      })
    } finally {
      setSavingPassword(false)
    }
  }

  const renderStatusMessage = () => {
    if (!statusMessage) return null
    const colorClass = statusMessage.type === 'success' ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-200' : 'border-rose-500/20 bg-rose-500/10 text-rose-200'
    return (
      <div className={`rounded-2xl border px-4 py-3 text-sm ${colorClass} mb-6`}>
        {statusMessage.text}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#030712] px-6 py-8 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="rounded-3xl border border-slate-800 bg-slate-950/80 p-8 shadow-xl shadow-slate-950/20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.32em] text-cyan-300/80">Account Settings</p>
              <h1 className="mt-3 text-3xl font-semibold text-white">Profile Settings</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                Manage your personal details, GitHub link, and security settings from one place.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#0b0f19] px-4 py-3 text-sm text-slate-300">
              Total Tools Uploaded
              <div className="mt-2 text-3xl font-semibold text-cyan-400">
                {profile ? profile.totalToolsUploaded : '—'}
              </div>
            </div>
          </div>
        </header>

        {renderStatusMessage()}

        <div className="grid gap-8 xl:grid-cols-2">
          <section className="rounded-3xl border border-slate-800 bg-slate-950/80 p-8 shadow-lg shadow-slate-950/10">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-white">Personal Information</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Update your profile bio, avatar URL, and GitHub link.
                </p>
              </div>
              {loadingProfile && (
                <div className="rounded-2xl bg-slate-900 px-4 py-2 text-xs text-slate-400">
                  Loading profile...
                </div>
              )}
            </div>

            <form onSubmit={handleProfileSave} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm text-slate-300">
                  Username
                  <input
                    value={profile?.userName ?? ''}
                    readOnly
                    className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-300 outline-none cursor-not-allowed"
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  Email Address
                  <input
                    value={profile?.email ?? ''}
                    readOnly
                    className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-300 outline-none cursor-not-allowed"
                  />
                </label>
              </div>

              <label className="block text-sm text-slate-300">
                Bio
                <textarea
                  value={profileForm.bio}
                  onChange={(event) => setProfileForm((prev) => ({ ...prev, bio: event.target.value }))}
                  rows={4}
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500"
                  placeholder="A short description for your profile"
                />
                {fieldErrors.bio && <p className="mt-2 text-xs text-rose-400">{fieldErrors.bio}</p>}
              </label>

              <label className="block text-sm text-slate-300">
                Profile Picture URL
                <input
                  type="url"
                  value={profileForm.profilePictureUrl}
                  onChange={(event) => setProfileForm((prev) => ({ ...prev, profilePictureUrl: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500"
                  placeholder="https://example.com/avatar.png"
                />
                {fieldErrors.profilePictureUrl && (
                  <p className="mt-2 text-xs text-rose-400">{fieldErrors.profilePictureUrl}</p>
                )}
              </label>

              <label className="block text-sm text-slate-300">
                GitHub Profile URL
                <input
                  type="url"
                  value={profileForm.gitHubUrl}
                  onChange={(event) => setProfileForm((prev) => ({ ...prev, gitHubUrl: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500"
                  placeholder="https://github.com/your-handle"
                />
                {fieldErrors.gitHubUrl && <p className="mt-2 text-xs text-rose-400">{fieldErrors.gitHubUrl}</p>}
              </label>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-slate-500">
                  Changes are saved to your account immediately after submitting.
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center justify-center rounded-2xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-3xl border border-slate-800 bg-slate-950/80 p-8 shadow-lg shadow-slate-950/10">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-white">Security Settings</h2>
              <p className="mt-2 text-sm text-slate-400">
                Update your account password and keep your workspace secure.
              </p>
            </div>

            <form onSubmit={handlePasswordSave} className="space-y-6">
              <label className="block text-sm text-slate-300">
                Current Password
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(event) => setPasswordForm((prev) => ({ ...prev, currentPassword: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500"
                  placeholder="Enter current password"
                />
                {fieldErrors.currentPassword && (
                  <p className="mt-2 text-xs text-rose-400">{fieldErrors.currentPassword}</p>
                )}
              </label>

              <label className="block text-sm text-slate-300">
                New Password
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(event) => setPasswordForm((prev) => ({ ...prev, newPassword: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500"
                  placeholder="Choose a strong new password"
                />
                {fieldErrors.newPassword && (
                  <p className="mt-2 text-xs text-rose-400">{fieldErrors.newPassword}</p>
                )}
              </label>

              <label className="block text-sm text-slate-300">
                Confirm New Password
                <input
                  type="password"
                  value={passwordForm.confirmNewPassword}
                  onChange={(event) => setPasswordForm((prev) => ({ ...prev, confirmNewPassword: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500"
                  placeholder="Repeat your new password"
                />
                {fieldErrors.confirmNewPassword && (
                  <p className="mt-2 text-xs text-rose-400">{fieldErrors.confirmNewPassword}</p>
                )}
              </label>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-slate-500">
                  Password changes require your current password for verification.
                </div>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex items-center justify-center rounded-2xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingPassword ? 'Saving...' : 'Change Password'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}
