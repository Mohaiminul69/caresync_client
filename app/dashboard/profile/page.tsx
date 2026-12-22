"use client";

import { Camera, ExternalLink, Loader2, Mail, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { RoleGate, Spinner } from "@/components/dashboard/role-gate";
import { ROLE_LABEL } from "@/lib/admin";
import { ApiError, apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { initials } from "@/lib/doctors";

type Profile = {
  name: string;
  email: string;
  image: string | null;
  role: keyof typeof ROLE_LABEL;
  phone: string;
  bio: string;
  memberSince: string | null;
  doctor: { slug: string; status: string } | null;
};

const PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp"];
const PHOTO_MAX = 2 * 1024 * 1024;
const BIO_MAX = 600;
const input =
  "min-h-11 w-full rounded-xl border border-line-strong bg-card px-3.5 text-[15px] text-ink placeholder:text-muted disabled:bg-canvas disabled:text-muted";
const label = "flex flex-col gap-1.5 text-sm font-semibold";

export default function ProfilePage() {
  return <RoleGate role="any" label="signed-in users">{() => <ProfileSettings />}</RoleGate>;
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function ProfileSettings() {
  const { refetch } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const fill = (p: Profile) => {
    setProfile(p);
    setName(p.name);
    setPhone(p.phone);
    setBio(p.bio);
    setImage(p.image ?? "");
  };

  useEffect(() => {
    let active = true;
    apiFetch<{ data: Profile }>("/profile")
      .then(({ data }) => active && fill(data))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  if (failed) {
    return (
      <p className="rounded-2xl border border-line bg-card p-6 text-body">
        Your profile could not be loaded. Please refresh the page.
      </p>
    );
  }
  if (!profile) return <Spinner />;

  const dirty =
    name.trim() !== profile.name ||
    phone.trim() !== profile.phone ||
    bio.trim() !== profile.bio ||
    image.trim() !== (profile.image ?? "");

  const upload = async (file: File) => {
    if (!PHOTO_TYPES.includes(file.type)) return toast.error("Choose a PNG, JPG or WebP image.");
    if (file.size > PHOTO_MAX) return toast.error("Choose an image under 2 MB.");
    setUploading(true);
    try {
      const { data } = await apiFetch<{ data: { url: string } }>("/profile/avatar", {
        method: "POST",
        body: JSON.stringify({ image: await readAsDataUrl(file) }),
      });
      setImage(data.url);
      toast.success("Photo uploaded. Save changes to use it.");
    } catch (err) {
      if (err instanceof ApiError && err.code === "UPLOAD_NOT_CONFIGURED") setShowLink(true);
      toast.error(err instanceof Error ? err.message : "The photo could not be uploaded.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await apiFetch<{ data: Profile }>("/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim(), phone: phone.trim(), bio: bio.trim(), image: image.trim() || null }),
      });
      fill(data);
      // The navbar and sidebar read the name and photo from the session.
      await refetch();
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Your profile could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const since = profile.memberSince
    ? new Date(profile.memberSince).toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    : null;
  const preview = image.trim();

  return (
    <div className="flex flex-col gap-7">
      <header>
        <div className="text-sm text-muted">Your account details</div>
        <h1 className="text-[32px] font-extrabold tracking-tight">Profile Settings</h1>
      </header>

      <form onSubmit={save} className="flex flex-wrap items-start gap-6">
        <section className="flex flex-[1_1_260px] flex-col items-center gap-4 rounded-[22px] border border-line bg-card p-6 text-center">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- photos are hosted on ImgBB or any link the user gives
            <img src={preview} alt="Profile photo" className="size-28 rounded-[28px] object-cover" />
          ) : (
            <span className="flex size-28 items-center justify-center rounded-[28px] bg-mint font-display text-3xl font-bold text-mint-ink">
              {initials(name || profile.name)}
            </span>
          )}
          <div>
            <div className="text-lg font-bold">{profile.name}</div>
            <div className="mt-1 flex items-center justify-center gap-2 text-sm text-muted">
              <span className="rounded-full bg-aqua px-2 py-px text-xs font-bold text-navy">{ROLE_LABEL[profile.role]}</span>
              {since && <span>Member since {since}</span>}
            </div>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept={PHOTO_TYPES.join(",")}
            className="sr-only"
            id="photo"
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
          <div className="flex flex-wrap justify-center gap-2">
            <label
              htmlFor="photo"
              className="flex cursor-pointer items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              {uploading ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Camera aria-hidden className="size-4" />}
              {uploading ? "Uploading…" : "Upload photo"}
            </label>
            {preview && (
              <button
                type="button"
                onClick={() => setImage("")}
                className="flex items-center gap-2 rounded-xl border border-line-strong px-4 py-2.5 text-sm font-semibold"
              >
                <Trash2 aria-hidden className="size-4" />
                Remove
              </button>
            )}
          </div>
          <p className="text-xs text-muted">PNG, JPG or WebP, up to 2 MB. Stored on ImgBB.</p>
          {showLink ? (
            <label className={`${label} w-full text-left`}>
              Image link
              <input type="url" value={image} onChange={(e) => setImage(e.target.value)} maxLength={500} placeholder="https://…" className={input} />
            </label>
          ) : (
            <button type="button" onClick={() => setShowLink(true)} className="text-sm font-semibold text-brand-ink hover:underline">
              Use an image link instead
            </button>
          )}
          {profile.doctor && (
            <Link
              href={`/doctors/${profile.doctor.slug}`}
              className="flex items-center gap-1.5 text-sm font-semibold text-brand-ink hover:underline"
            >
              View public doctor profile
              <ExternalLink aria-hidden className="size-3.5" />
            </Link>
          )}
        </section>

        <section className="flex flex-[999_1_420px] flex-col gap-5 rounded-[22px] border border-line bg-card p-6">
          <h2 className="text-[21px] font-bold">Personal information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>
              Full name
              <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={80} autoComplete="name" className={input} />
            </label>
            <label className={label}>
              Mobile number
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                pattern="(\+?880|0)1[3-9][0-9]{8}"
                title="A Bangladeshi mobile number, e.g. 01712345678"
                placeholder="01712345678"
                autoComplete="tel"
                className={input}
              />
            </label>
          </div>
          <label className={label}>
            <span className="flex items-center gap-1.5">
              <Mail aria-hidden className="size-4 text-muted" />
              Email
            </span>
            <input value={profile.email} disabled className={input} />
            <span className="text-xs font-normal text-muted">Your sign-in email cannot be changed here.</span>
          </label>
          <label className={label}>
            {profile.role === "operator" ? "Professional bio (shown on your doctor profile)" : "About you"}
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={BIO_MAX}
              rows={5}
              placeholder={
                profile.role === "operator"
                  ? "Your experience, special interests and where you practise."
                  : "Anything your doctors should know, e.g. long-term conditions or allergies."
              }
              className={`${input} py-3`}
            />
            <span className="self-end text-xs font-normal text-muted">
              {bio.length}/{BIO_MAX}
            </span>
          </label>
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              disabled={!dirty || saving}
              onClick={() => fill(profile)}
              className="rounded-xl border border-line-strong px-5 py-2.5 font-semibold disabled:opacity-40"
            >
              Discard
            </button>
            <button
              type="submit"
              disabled={!dirty || saving || uploading}
              className="flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
            >
              {saving && <Loader2 aria-hidden className="size-4 animate-spin" />}
              Save changes
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
