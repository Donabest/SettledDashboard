import { Save } from "lucide-react";
import { prop } from "../utils/type";
import { Field } from "./field";
import Image from "next/image";
import { useState } from "react";

function ProfileSettings({ activeTab }: prop) {
  const [preview, setPreview] = useState("");
  return (
    <>
      {activeTab === "Profile" && (
        <div>
          <div className="border-b border-border pb-5">
            <h2 className="text-lg font-medium text-white">Profile</h2>
            <p className="mt-1 text-sm text-muted">
              Your personal details used across the workspace.
            </p>
          </div>
          <div className="mt-6 flex items-center gap-4">
            {preview ? (
              <Image
                src={preview ?? ""}
                alt=""
                height={300}
                width={300}
                className="flex h-14 w-14 items-center justify-center rounded-full text-sm font-bold bg-muted text-white"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full text-sm font-bold bg-muted text-white">
                JD
              </div>
            )}
            <div className="flex flex-col justify-center items-start">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-border px-3 py-2 text-xs text-white transition-colors hover:bg-white/5">
                change Photo
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setPreview(URL.createObjectURL(file));
                    }
                  }}
                />
              </label>
              <p className="mt-1.5 text-[11px] text-muted">
                JPG, PNG, or WEBP. Max 2MB.
              </p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" value="John Doe" />
            <Field label="Email address" value="john.doe@gmail.com" />
            <Field label="Job title" value="Founder" />
            <Field label="Phone number" placeholder="Add phone number" />
          </div>
          <button className="mt-7 flex items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold text-white  border border-muted/10 transition-colors cursor-pointer hover:border-white/20">
            <Save size={15} />
            Save profile
          </button>
        </div>
      )}
    </>
  );
}

export default ProfileSettings;
