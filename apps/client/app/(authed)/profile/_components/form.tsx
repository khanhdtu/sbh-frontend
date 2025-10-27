"use client";

import { withActivatedForm } from "@client/app/_hoc/withActivatedForm";
import { ClientUpdate, clientUpdateSchema } from "@client/server/api/schemas/user";
import { api } from "@client/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { DatePicker } from "@workspace/ui/components/date-picker";
import { Detail } from "@workspace/ui/components/detail";
import { Form, FormField, HorizontalFormField } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { PhoneInput } from "@workspace/ui/components/phone-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";
import { format, parse } from "date-fns";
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
    gender: string;
    dateOfBirth: string;
    homeAddress: string;
    companyName: string;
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

  const form = useForm<ClientUpdate>({
    resolver: zodResolver(clientUpdateSchema),
    defaultValues: profileData,
    reValidateMode: "onChange",
  });

  const readOnly = !isActivated;

  const { mutate: updateClient, isPending: isUpdating } = api.user.update.useMutation({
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

  const handleSubmit = (values: ClientUpdate) => {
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
        updateClient({
          id: profileData.id,
          name: values.name,
          phone: values.phone,
          gender: values.gender,
          dateOfBirth: values.dateOfBirth,
          homeAddress: values.homeAddress,
          companyName: values.companyName,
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
        gender: values.gender,
        dateOfBirth: values.dateOfBirth,
        homeAddress: values.homeAddress,
        companyName: values.companyName,
      };
      updateClient(updatedValues);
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
    <Form {...form}>
      <form
        ref={ref}
        onSubmit={form.handleSubmit(handleSubmit)}
        className={cn(
          "flex w-full max-w-[863px] flex-col gap-2 rounded-2xl border border-[var(--input-border-default)] bg-white",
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
                  <Detail
                    label="Name"
                    value={profileData.name || "Not provided"}
                    className={{
                      value: profileData.name
                        ? "text-input-text-filled"
                        : "text-input-text-placeholder",
                    }}
                  />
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
                control={form.control}
                name="name"
                className="w-full"
                required={true}
                render={({ field }) => (
                  <Input
                    id="name"
                    placeholder="Enter your name"
                    {...field}
                    onKeyDown={onlyLettersAndSpaces}
                    disabled={isUpdating}
                  />
                )}
              />
            )}
          </div>

          {/* Gender Row */}
          <div className="flex items-center border-b border-[var(--white-stroke)] px-9 py-6">
            {!isEditing ? (
              <>
                <div className="flex-1">
                  <Detail
                    label="Gender"
                    value={
                      profileData.gender === "male"
                        ? "Male"
                        : profileData.gender === "female"
                          ? "Female"
                          : "Not provided"
                    }
                    className={{
                      value: profileData.gender
                        ? "text-input-text-filled"
                        : "text-input-text-placeholder",
                    }}
                  />
                </div>
                {!readOnly && (
                  <Button variant="ghost" className="h-auto p-0" onClick={handleEditClick}>
                    <PencilIcon size={20} className="text-[var(--red)]" />
                  </Button>
                )}
              </>
            ) : (
              <HorizontalFormField
                label="Gender"
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isUpdating}
                    readOnly={readOnly}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            )}
          </div>

          {/* Date of Birth Row */}
          <div className="flex items-center border-b border-[var(--white-stroke)] px-9 py-6">
            {!isEditing ? (
              <>
                <div className="flex-1">
                  <Detail
                    label="Date of Birth"
                    value={profileData.dateOfBirth || "Not provided"}
                    className={{
                      value: profileData.dateOfBirth
                        ? "text-input-text-filled"
                        : "text-input-text-placeholder",
                    }}
                  />
                </div>
                {!readOnly && (
                  <Button variant="ghost" className="h-auto p-0" onClick={handleEditClick}>
                    <PencilIcon size={20} className="text-[var(--red)]" />
                  </Button>
                )}
              </>
            ) : (
              <HorizontalFormField
                label="Date of Birth"
                control={form.control}
                name="dateOfBirth"
                render={({ field }) => (
                  <DatePicker
                    value={field.value ? parse(field.value, "yyyy-MM-dd", new Date()) : undefined}
                    onSelect={(date) => {
                      if (date) {
                        field.onChange(format(date, "yyyy-MM-dd"));
                      }
                    }}
                    disabled={isUpdating}
                    readOnly={readOnly}
                  />
                )}
              />
            )}
          </div>

          {/* Home Address Row */}
          <div className="flex items-center border-b border-[var(--white-stroke)] px-9 py-6">
            {!isEditing ? (
              <>
                <div className="flex-1">
                  <Detail
                    label="Home Address"
                    value={profileData.homeAddress || "Not provided"}
                    className={{
                      value: profileData.homeAddress
                        ? "text-input-text-filled"
                        : "text-input-text-placeholder",
                    }}
                  />
                </div>
                {!readOnly && (
                  <Button variant="ghost" className="h-auto p-0" onClick={handleEditClick}>
                    <PencilIcon size={20} className="text-[var(--red)]" />
                  </Button>
                )}
              </>
            ) : (
              <HorizontalFormField
                label="Home Address"
                control={form.control}
                name="homeAddress"
                className="w-full"
                render={({ field }) => (
                  <Input
                    id="homeAddress"
                    placeholder="Enter your home address"
                    {...field}
                    disabled={isUpdating}
                  />
                )}
              />
            )}
          </div>

          {/* Company Name Row */}
          <div className="flex items-center border-b border-[var(--white-stroke)] px-9 py-6">
            {!isEditing ? (
              <>
                <div className="flex-1">
                  <Detail
                    label="Company Name"
                    value={profileData.companyName || "Not provided"}
                    className={{
                      value: profileData.companyName
                        ? "text-input-text-filled"
                        : "text-input-text-placeholder",
                    }}
                  />
                </div>
                {!readOnly && (
                  <Button variant="ghost" className="h-auto p-0" onClick={handleEditClick}>
                    <PencilIcon size={20} className="text-[var(--red)]" />
                  </Button>
                )}
              </>
            ) : (
              <HorizontalFormField
                label="Company Name"
                control={form.control}
                name="companyName"
                className="w-full"
                render={({ field }) => (
                  <Input
                    id="companyName"
                    placeholder="Enter your company name"
                    {...field}
                    disabled={isUpdating}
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
                  <Detail
                    label="Contact Number"
                    value={profileData.phone || "Not provided"}
                    className={{
                      value: profileData.phone
                        ? "text-input-text-filled"
                        : "text-input-text-placeholder",
                    }}
                  />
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
                    disabled={isUpdating}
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
        </div>

        {/* Form actions */}
        {isEditing && (
          <div className="flex justify-end gap-2 p-9 pt-3">
            <Button variant="secondary" type="button" disabled={isUpdating} onClick={handleCancel}>
              Cancel
            </Button>
            <LoadingButton type="submit" isLoading={isUpdating}>
              Save Changes
            </LoadingButton>
          </div>
        )}
      </form>
    </Form>
  );
});

const WithActivatedProfileForm = withActivatedForm(ProfileForm) as ComponentType<
  Omit<ProfileFormProps, "isActivated">
>;

export default WithActivatedProfileForm;
