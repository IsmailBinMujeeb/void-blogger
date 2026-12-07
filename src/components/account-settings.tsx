"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { OrbitingSpheres } from "@/components/loader";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/hooks/useAuth";
import { authClient } from "@/lib/authClient";
import { zodResolver } from "@hookform/resolvers/zod";
import { CameraIcon } from "@phosphor-icons/react";
import axios from "axios";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import z from "zod";

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Name must be at least 2 characters." })
    .max(60, { message: "Name must be at most 60 characters." }),
});

const emailSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(8, {
      message: "Password must be at least 8 characters.",
    }),
    newPassword: z.string().min(8, {
      message: "Password must be at least 8 characters.",
    }),
    confirmPassword: z.string().min(8, {
      message: "Password must be at least 8 characters.",
    }),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

async function uploadAvatar(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await axios.post<{
    success: boolean;
    message: string;
    url: string | null;
  }>("/api/user/avatar", formData);

  if (!response.data.success || !response.data.url) {
    throw new Error(response.data.message || "Failed to upload image.");
  }

  return response.data.url;
}

export function AccountSettings() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center py-16">
        <OrbitingSpheres size="md" className="m-auto" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-16 text-center text-muted-foreground">
        You need to be signed in to manage your account.
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl py-2">
      <h1 className="font-semibold text-[1.75rem] tracking-tight">
        Account settings
      </h1>
      <p className="mt-1 text-muted-foreground">
        Manage your profile, email, and password.
      </p>

      <div className="mt-8 flex flex-col gap-6">
        <ProfileSection
          key={user.id}
          user={{ name: user.name, email: user.email, image: user.image }}
        />
        <EmailSection key={`email-${user.email}`} email={user.email} />
        <PasswordSection />
      </div>
    </div>
  );
}

function ProfileSection({
  user,
}: {
  user: { name: string; email: string; image?: string | null };
}) {
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name },
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState(user.image ?? "");
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (!preview) return;

    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    event.target.value = "";

    if (!selected) return;

    if (!ALLOWED_TYPES.includes(selected.type)) {
      toast.add({
        title: "Please choose a JPEG, PNG, WebP, or GIF image.",
        type: "error",
      });
      return;
    }

    if (selected.size > MAX_FILE_SIZE) {
      toast.add({ title: "Image must be smaller than 5 MB.", type: "error" });
      return;
    }

    setPreview(URL.createObjectURL(selected));
    setFile(selected);
  }

  async function onSubmit(values: z.infer<typeof profileSchema>) {
    return toast.promise(
      (async () => {
        let imageUrl = image;

        if (file) {
          imageUrl = await uploadAvatar(file);
        }

        const { error } = await authClient.updateUser({
          name: values.name,
          image: imageUrl || null,
        });

        if (error) {
          throw new Error(error.message || "Failed to update profile.");
        }

        setImage(imageUrl);
        setPreview(null);
        setFile(null);
        form.reset({ name: values.name });

        return "Profile updated successfully";
      })(),
      {
        loading: "Saving profile...",
        success: (message) => message as string,
        error: (error) =>
          (error as Error).message || "Failed to update profile.",
      },
    );
  }

  const displayImage = preview || image;

  return (
    <Card className="gap-6">
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          Update your photo and display name. Your name is shown on the posts
          you publish.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel>Profile image</FieldLabel>
              <div className="flex items-center gap-4">
                <Avatar className="size-20 border">
                  <AvatarImage
                    alt={user.name}
                    src={displayImage}
                    className="object-cover"
                  />
                  <AvatarFallback className="text-xl">
                    {user.name?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <CameraIcon /> Change photo
                  </Button>
                  <FieldDescription>
                    JPEG, PNG, WebP or GIF. Max 5 MB.
                  </FieldDescription>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>
            </Field>

            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Name</FieldLabel>
                  <Input
                    aria-invalid={fieldState.invalid}
                    placeholder="Your name"
                    {...field}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Field>
              <FieldLabel>Email</FieldLabel>
              <Input value={user.email} disabled readOnly />
              <FieldDescription>
                Change your email in the section below.
              </FieldDescription>
            </Field>

            <Field orientation="horizontal">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                Save changes
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

function EmailSection({ email }: { email: string }) {
  const form = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email },
  });

  async function onSubmit(values: z.infer<typeof emailSchema>) {
    return toast.promise(
      (async () => {
        const { error } = await authClient.changeEmail({
          newEmail: values.email,
          callbackURL: "/account",
        });

        if (error) {
          throw new Error(error.message || "Failed to update email.");
        }

        form.reset({ email: values.email });

        return "Email updated successfully";
      })(),
      {
        loading: "Updating email...",
        success: (message) => message as string,
        error: (error) => (error as Error).message || "Failed to update email.",
      },
    );
  }

  return (
    <Card className="gap-6">
      <CardHeader>
        <CardTitle>Email</CardTitle>
        <CardDescription>
          The email address used to sign in to your account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              control={form.control}
              name="email"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Email address</FieldLabel>
                  <Input
                    aria-invalid={fieldState.invalid}
                    placeholder="you@example.com"
                    type="email"
                    {...field}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Field orientation="horizontal">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                Update email
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

function PasswordSection() {
  const form = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: z.infer<typeof passwordSchema>) {
    return toast.promise(
      (async () => {
        const { error } = await authClient.changePassword({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
          revokeOtherSessions: true,
        });

        if (error) {
          throw new Error(error.message || "Failed to update password.");
        }

        form.reset();

        return "Password updated successfully";
      })(),
      {
        loading: "Updating password...",
        success: (message) => message as string,
        error: (error) =>
          (error as Error).message || "Failed to update password.",
      },
    );
  }

  return (
    <Card className="gap-6">
      <CardHeader>
        <CardTitle>Password</CardTitle>
        <CardDescription>
          Choose a strong password. Changing it signs you out of other devices.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            {(
              [
                ["currentPassword", "Current password"],
                ["newPassword", "New password"],
                ["confirmPassword", "Confirm new password"],
              ] as const
            ).map(([name, label]) => (
              <Controller
                key={name}
                control={form.control}
                name={name}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{label}</FieldLabel>
                    <Input
                      aria-invalid={fieldState.invalid}
                      placeholder={label}
                      type="password"
                      {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            ))}

            <Field orientation="horizontal">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                Update password
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
