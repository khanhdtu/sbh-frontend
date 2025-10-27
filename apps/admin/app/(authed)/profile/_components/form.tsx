"use client";

import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { UserUpdate, userUpdateSchema } from "@admin/server/api/schemas/user";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { Detail } from "@workspace/ui/components/detail";
import { Form, FormField, HorizontalFormField } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { PhoneInput } from "@workspace/ui/components/phone-input";
import { cn } from "@workspace/ui/lib/utils";
import { PencilIcon, Upload } from "lucide-react";
import { ComponentType, HTMLAttributes, forwardRef, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import PageTitle from "../../_components/page/title";
import { UserAvatar } from "../../_components/profile/profile";

type ProfileFormProps = HTMLAttributes<HTMLFormElement> & {
  profileData: {
    id: number;
    name: string;
    email: string;
    phone: string;
    role: string;
    avatarURL: string;
  };
  isActivated: boolean;
};

const ProfileForm = forwardRef<HTMLFormElement, ProfileFormProps>(function ProfileForm(
  { profileData, isActivated, className, ...props },
  ref
) {
  const [isEditing, setIsEditing] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const utils = api.useUtils();

  const form = useForm<UserUpdate>({
    resolver: zodResolver(userUpdateSchema),
    defaultValues: profileData,
    reValidateMode: "onChange",
  });

  const readOnly = !isActivated;

  const { mutate: updateUser, isPending: isUpdating } = api.user.update.useMutation({
    onSuccess: () => {
      toast.success("Profile has been updated");
      utils.user.me.invalidate(undefined, {
        refetchType: "all",
      });
      setIsEditing(false);
      setAvatarPreview(null);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = (values: UserUpdate) => {
    if (values.avatar instanceof File) {
      // Convert file to base64 before sending through TRPC
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Data = {
          data: reader.result as string,
          filename: values.avatar instanceof File ? values.avatar.name : "image.png",
          mimetype: values.avatar instanceof File ? values.avatar.type : "image/png",
        };

        // Send the base64 data through TRPC
        updateUser({
          id: profileData.id,
          name: values.name,
          phone: values.phone,
          avatar: base64Data,
        });
      };

      // Start reading the file as base64
      reader.readAsDataURL(values.avatar);
    } else {
      // No file to upload, just send the regular data
      const updatedValues = {
        id: profileData.id,
        name: values.name,
        phone: values.phone,
      };
      updateUser(updatedValues);
    }
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    form.reset(profileData);
    setIsEditing(false);
    setAvatarPreview(null);
  };

  const onlyLettersAndSpaces = (e: React.KeyboardEvent) => {
    const regex = /^[a-zA-Z\s\-']*$/;
    const allowedKeys = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
    if (!regex.test(e.key) && !allowedKeys.includes(e.key)) {
      e.preventDefault();
    }
  };

  const handleAvatarClick = () => {
    if (isEditing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file type
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file");
        return;
      }

      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }

      // Create a preview URL and also store the file for later conversion to base64
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);

        // Store the file directly in the form
        // It will be converted to base64 during form submission
        form.setValue("avatar", file);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      {isUpdating && <LoadingOverlay fullScreen size="lg" />}
      <Form {...form}>
        <form
          ref={ref}
          onSubmit={form.handleSubmit(handleSubmit)}
          className={cn(
            "flex w-full max-w-[863px] flex-col gap-10 rounded-2xl border border-[var(--input-border-default)] bg-white",
            className
          )}
          {...props}
        >
          {/* Hidden file input */}
          <FormField
            control={form.control}
            name="avatar"
            render={({}) => (
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
              />
            )}
          />

          {/* Header */}
          <div
            className={cn(
              "flex items-start gap-9 border-b border-[var(--white-stroke)] p-9",
              className
            )}
          >
            <div className="flex flex-1 flex-col gap-4">
              <PageTitle title="Profile Detail" backable={false} />
              {!readOnly && (
                <p className="text-[var(--neutral-gray)]">
                  {!isEditing
                    ? "Click edit button to update your information"
                    : "Update your profile information"}
                </p>
              )}
            </div>
            <div
              className={cn(
                "flex h-20 w-20 items-center justify-center overflow-hidden rounded-full",
                isEditing ? "cursor-pointer hover:opacity-80" : "",
                isEditing && !avatarPreview ? "bg-black/20" : "",
                isUpdating ? "pointer-events-none" : "",
                className
              )}
              onClick={handleAvatarClick}
            >
              {isEditing ? (
                <>
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Avatar preview"
                      className="h-full w-full object-cover"
                    />
                  ) : profileData.avatarURL ? (
                    <div className="relative h-full w-full">
                      <img
                        src={`${profileData.avatarURL}`}
                        alt={`${profileData.name}'s avatar`}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                        <Upload className="h-8 w-8 text-white" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center">
                      <Upload className="h-8 w-8 text-white" />
                      <span className="mt-1 text-xs text-white">Upload</span>
                    </div>
                  )}
                </>
              ) : (
                <UserAvatar
                  className="size-20 text-4xl"
                  user={{
                    avatar: { url: profileData.avatarURL },
                    name: profileData.name,
                  }}
                />
              )}
            </div>
          </div>

          {/* Information */}
          <div className={cn("flex flex-col", className)}>
            {/* Name Row */}
            <div className="flex items-center border-b border-[var(--white-stroke)] px-9 py-6">
              {!isEditing ? (
                <>
                  <div className="flex-1">
                    <Detail label="Name" value={profileData.name} />
                  </div>
                  {!readOnly && (
                    <Button variant="ghost" className="h-auto p-0" onClick={handleEditClick}>
                      <PencilIcon size={20} className="text-[var(--red)]" />
                    </Button>
                  )}
                </>
              ) : (
                <HorizontalFormField
                  label="Name"
                  required={true}
                  control={form.control}
                  name="name"
                  className="w-full"
                  render={({ field }) => (
                    <Input
                      id="name"
                      placeholder="Enter your name"
                      {...field}
                      onKeyDown={onlyLettersAndSpaces}
                    />
                  )}
                />
              )}
            </div>

            {/* Phone Row */}
            <div className="flex items-center border-b border-[var(--white-stroke)] px-9 py-6">
              {!isEditing ? (
                <>
                  <div className="flex-1">
                    <Detail label="Contact Number" value={profileData.phone} />
                  </div>
                  {!readOnly && (
                    <Button variant="ghost" className="h-auto p-0" onClick={handleEditClick}>
                      <PencilIcon size={20} className="text-[var(--red)]" />
                    </Button>
                  )}
                </>
              ) : (
                <HorizontalFormField
                  label="Contact Number"
                  required={true}
                  control={form.control}
                  name="phone"
                  className="w-full"
                  render={({ field }) => (
                    <PhoneInput
                      placeholder="Enter contact number"
                      {...field}
                      value={field.value ?? ""}
                      international={false}
                    />
                  )}
                />
              )}
            </div>

            {/* Email Row */}
            <div className="flex items-center border-b border-[var(--white-stroke)] px-9 py-6">
              <div className="flex-1">
                <Detail label="Email Address" value={profileData.email} />
              </div>
              <Button variant="ghost" className="h-auto p-0"></Button>
            </div>

            {/* Role Row */}
            <div className="flex items-center px-9 py-6">
              <div className="flex-1">
                <Detail label="Role" value={profileData.role} />
              </div>
            </div>
          </div>

          {/* Form actions */}
          {isEditing && (
            <div className="flex justify-end gap-2 p-9 pt-3">
              <Button
                variant="secondary"
                type="button"
                disabled={isUpdating}
                onClick={handleCancel}
              >
                Cancel
              </Button>
              <LoadingButton type="submit">Save Changes</LoadingButton>
            </div>
          )}
        </form>
      </Form>
    </>
  );
});

const WithActivatedProfileForm = withActivatedForm(ProfileForm) as ComponentType<
  Omit<ProfileFormProps, "isActivated">
>;

export default WithActivatedProfileForm;
