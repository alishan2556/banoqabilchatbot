"use client";

import { useState, useRef, type ChangeEvent } from "react";
import {
  updateProfile,
  updatePassword,
  updateEmail,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuthStore } from "@/lib/auth-store";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Camera,
  Loader2,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Save,
  KeyRound,
  Shield,
  Trash2,
  Check,
  X,
  AlertTriangle,
} from "lucide-react";

interface ProfileModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MAX_AVATAR_DIM = 256;

/** Read an image File, resize it to a square thumbnail, and return a JPEG data URL. */
function fileToCompressedAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = Math.min(img.width, img.height);
        const sx = (img.width - size) / 2;
        const sy = (img.height - size) / 2;
        const canvas = document.createElement("canvas");
        canvas.width = MAX_AVATAR_DIM;
        canvas.height = MAX_AVATAR_DIM;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported"));
          return;
        }
        ctx.drawImage(img, sx, sy, size, size, 0, 0, MAX_AVATAR_DIM, MAX_AVATAR_DIM);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => reject(new Error("Could not load image"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

export function ProfileModal({ open, onOpenChange }: ProfileModalProps) {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const updateLocalPhoto = useAuthStore((s) => s.updateLocalPhoto);
  const { toast } = useToast();

  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    user?.photoURL || null
  );
  const [pendingPhoto, setPendingPhoto] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // password change
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // email change
  const [newEmail, setNewEmail] = useState(user?.email || "");
  const [emailPwd, setEmailPwd] = useState("");
  const [savingEmail, setSavingEmail] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  // Reset fields whenever the modal opens
  const handleOpenChange = (next: boolean) => {
    if (next) {
      setDisplayName(user?.displayName || "");
      setPhotoPreview(user?.photoURL || null);
      setPendingPhoto(null);
      setNewEmail(user?.email || "");
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
      setEmailPwd("");
    }
    onOpenChange(next);
  };

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please choose an image file (JPG, PNG, etc.).",
        variant: "destructive",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Image too large",
        description: "Please choose an image under 5 MB.",
        variant: "destructive",
      });
      return;
    }
    try {
      const dataUrl = await fileToCompressedAvatar(file);
      setPhotoPreview(dataUrl);
      setPendingPhoto(dataUrl);
    } catch {
      toast({
        title: "Could not process image",
        description: "Please try a different image.",
        variant: "destructive",
      });
    }
  };

  const removePhoto = () => {
    setPhotoPreview(null);
    setPendingPhoto(""); // empty string signals removal
  };

  const initials = user?.initials || "U";

  const handleSaveProfile = async () => {
    const fbUser = auth.currentUser;
    if (!fbUser) return;
    setSavingProfile(true);
    try {
      const nameChanged =
        displayName.trim() && displayName.trim() !== fbUser.displayName;
      const photoChanged = pendingPhoto !== null;

      if (!nameChanged && !photoChanged) {
        toast({ title: "No changes to save" });
        setSavingProfile(false);
        return;
      }

      // Only send displayName to Firebase - photoURL has a length limit and
      // can't hold base64 data URLs. Photos are stored locally instead.
      if (nameChanged) {
        await updateProfile(fbUser, { displayName: displayName.trim() });
      }

      // Determine the new photo: if photo changed, use the pending one;
      // otherwise keep the existing photoURL.
      const newPhoto = photoChanged ? pendingPhoto || null : user!.photoURL;

      // Store the photo locally (localStorage) if it changed.
      if (photoChanged) {
        updateLocalPhoto(pendingPhoto || null);
      }

      // Refresh the auth store with the new name + photo in one go.
      const newName = nameChanged ? displayName.trim() : user!.displayName || "";
      setUser({
        ...user!,
        displayName: newName || user!.displayName,
        photoURL: newPhoto,
        initials:
          (newName || "")
            .split(/\s+/)
            .map((p) => p[0])
            .filter(Boolean)
            .slice(0, 2)
            .join("")
            .toUpperCase() || user!.initials,
      });
      setPendingPhoto(null);
      toast({
        title: "Profile updated",
        description: "Your changes have been saved.",
      });
    } catch (err) {
      toast({
        title: "Could not save profile",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.email) return;
    if (newPwd.length < 6) {
      toast({
        title: "Password too short",
        description: "New password must be at least 6 characters.",
        variant: "destructive",
      });
      return;
    }
    if (newPwd !== confirmPwd) {
      toast({
        title: "Passwords don't match",
        description: "New password and confirmation must be the same.",
        variant: "destructive",
      });
      return;
    }
    setSavingPassword(true);
    try {
      // Re-authenticate the user with their current password first.
      const credential = EmailAuthProvider.credential(fbUser.email, currentPwd);
      await reauthenticateWithCredential(fbUser, credential);
      await updatePassword(fbUser, newPwd);
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
      toast({
        title: "Password changed",
        description: "Your password has been updated successfully.",
      });
    } catch (err) {
      const code = (err as { code?: string }).code || "";
      toast({
        title: "Could not change password",
        description:
          code === "auth/wrong-password" || code === "auth/invalid-credential"
            ? "Your current password is incorrect."
            : code === "auth/too-many-requests"
            ? "Too many attempts. Please wait and try again."
            : (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleChangeEmail = async () => {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.email) return;
    if (!newEmail.trim() || newEmail.trim() === fbUser.email) {
      toast({ title: "No email change" });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      toast({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }
    setSavingEmail(true);
    try {
      const credential = EmailAuthProvider.credential(fbUser.email, emailPwd);
      await reauthenticateWithCredential(fbUser, credential);
      await updateEmail(fbUser, newEmail.trim());
      setUser({ ...user!, email: newEmail.trim() });
      setEmailPwd("");
      toast({
        title: "Email updated",
        description: "Your email address has been changed.",
      });
    } catch (err) {
      const code = (err as { code?: string }).code || "";
      toast({
        title: "Could not change email",
        description:
          code === "auth/wrong-password" || code === "auth/invalid-credential"
            ? "Your current password is incorrect."
            : code === "auth/email-already-in-use"
            ? "That email is already in use by another account."
            : code === "auth/operation-not-allowed"
            ? "Email change is not enabled for this project."
            : (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSavingEmail(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl p-0 gap-0 max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <DialogTitle className="text-xl flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            My Profile
          </DialogTitle>
          <DialogDescription>
            Manage your account details, profile picture and security settings.
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto bq-scroll px-6 py-5 space-y-7">
          {/* Profile picture + name */}
          <section>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Profile
            </h3>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="w-24 h-24 rounded-full overflow-hidden ring-2 ring-border shadow-sm grid place-items-center bg-secondary">
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt={displayName || "Profile"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span
                      className="w-full h-full grid place-items-center text-white text-2xl font-bold"
                      style={{
                        background: "linear-gradient(135deg, #8B5CF6, #A855F7)",
                      }}
                    >
                      {initials}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="absolute -bottom-1 -right-1 grid place-items-center w-9 h-9 rounded-full bg-primary text-primary-foreground shadow-md ring-2 ring-card hover:opacity-90 transition-opacity"
                  aria-label="Change profile picture"
                >
                  <Camera className="w-[18px] h-[18px]" />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFile}
                />
              </div>

              {/* Name + actions */}
              <div className="flex-1 w-full min-w-0">
                <label className="block">
                  <span className="block text-xs font-semibold text-muted-foreground mb-1.5">
                    Display name
                  </span>
                  <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-secondary/60 border border-transparent focus-within:border-primary/40 focus-within:bg-card transition-colors">
                    <User className="w-[18px] h-[18px] text-muted-foreground" />
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </label>
                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={handleSaveProfile}
                    disabled={savingProfile}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
                  >
                    {savingProfile ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Save profile
                  </button>
                  {photoPreview && (
                    <button
                      onClick={removePhoto}
                      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border text-foreground text-sm font-medium hover:bg-secondary transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove photo
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Email */}
          <section>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Email address
            </h3>
            <div className="rounded-xl border border-border p-4 space-y-3">
              <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-secondary/60">
                <Mail className="w-[18px] h-[18px] text-muted-foreground" />
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-500" />
                Changing your email requires your current password for security.
              </p>
              <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-secondary/60 border border-transparent focus-within:border-primary/40 focus-within:bg-card transition-colors">
                <Lock className="w-[18px] h-[18px] text-muted-foreground" />
                <input
                  type="password"
                  value={emailPwd}
                  onChange={(e) => setEmailPwd(e.target.value)}
                  placeholder="Current password"
                  autoComplete="current-password"
                  className="w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <button
                onClick={handleChangeEmail}
                disabled={savingEmail || !newEmail.trim() || !emailPwd}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {savingEmail ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Mail className="w-4 h-4" />
                )}
                Update email
              </button>
            </div>
          </section>

          {/* Password */}
          <section>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Security
            </h3>
            <div className="rounded-xl border border-border p-4 space-y-3">
              <PasswordField
                label="Current password"
                value={currentPwd}
                onChange={setCurrentPwd}
                show={showCurrent}
                onToggle={() => setShowCurrent((s) => !s)}
                placeholder="Enter your current password"
                autoComplete="current-password"
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <PasswordField
                  label="New password"
                  value={newPwd}
                  onChange={setNewPwd}
                  show={showNew}
                  onToggle={() => setShowNew((s) => !s)}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                />
                <PasswordField
                  label="Confirm new password"
                  value={confirmPwd}
                  onChange={setConfirmPwd}
                  show={showNew}
                  onToggle={() => setShowNew((s) => !s)}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                />
              </div>
              {newPwd && confirmPwd && (
                <p
                  className={cn(
                    "text-xs flex items-center gap-1.5",
                    newPwd === confirmPwd
                      ? "text-emerald-600"
                      : "text-destructive"
                  )}
                >
                  {newPwd === confirmPwd ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <X className="w-3.5 h-3.5" />
                  )}
                  {newPwd === confirmPwd
                    ? "Passwords match"
                    : "Passwords do not match"}
                </p>
              )}
              <button
                onClick={handleChangePassword}
                disabled={
                  savingPassword ||
                  !currentPwd ||
                  !newPwd ||
                  !confirmPwd
                }
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {savingPassword ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
                Change password
              </button>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="border-t px-6 py-3 flex items-center justify-between bg-card/50">
          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            Secured by Firebase Authentication
          </p>
          <button
            onClick={() => handleOpenChange(false)}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-border text-foreground text-sm font-medium hover:bg-secondary transition-colors"
          >
            Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  show,
  onToggle,
  placeholder,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggle: () => void;
  placeholder: string;
  autoComplete: string;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-muted-foreground mb-1.5">
        {label}
      </span>
      <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-secondary/60 border border-transparent focus-within:border-primary/40 focus-within:bg-card transition-colors">
        <Lock className="w-[18px] h-[18px] text-muted-foreground" />
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
        />
        <button
          type="button"
          onClick={onToggle}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? (
            <EyeOff className="w-[18px] h-[18px]" />
          ) : (
            <Eye className="w-[18px] h-[18px]" />
          )}
        </button>
      </div>
    </label>
  );
}
