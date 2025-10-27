"use client";

import { useLogout, useUser } from "@client/app/_hooks/session";
import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar";
import { cn } from "@workspace/ui/lib/utils";
import { ChevronDown, Heart, LogOut, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { ComponentPropsWithRef } from "react";

interface AvatarProps {
  user: {
    avatar: {
      url: string;
    };
    name: string;
  };
  className?: string;
}

export function UserAvatar({ user, className }: AvatarProps) {
  return (
    <Avatar className={className}>
      <AvatarImage src={user.avatar?.url} />
      <AvatarFallback>{user.name?.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}

type ProfileProps = ComponentPropsWithRef<"div">;

function Profile({ className, ...props }: ProfileProps) {
  const { user } = useUser();
  const logout = useLogout();
  const router = useRouter();

  const goToProfile = () => {
    router.push("/profile");
  };

  const goToFavorites = () => {
    router.push("/favorites");
  };

  return (
    <div
      className={cn(
        "text-roboto group relative h-full flex items-center space-x-3 justify-self-end",
        className
      )}
      {...props}
    >
      <button
        className={cn(
          "text-neutral-gray hover:text-nav-text-hover-active flex h-full items-center gap-1 text-sm font-medium transition-colors"
        )}
        onClick={goToProfile}
      >
        <div className="flex cursor-pointer items-center gap-2.5">
          {user && (
            <>
              <UserAvatar user={user} className="size-11 text-base" />
              <div className="flex flex-col items-start gap-0.5">
                <div className="font-roboto font-semibold capitalize text-black">{user.name}</div>
                <div className="text-nav-text-default font-roboto capitalize">
                  {user.role?.name}
                </div>
              </div>
            </>
          )}
          <ChevronDown className="h-4 w-4 self-start transition-transform group-hover:rotate-180" />
        </div>
      </button>
      <div
        className={cn(
          "bg-nav-background-default border-nav-stroke max-w-50 invisible absolute right-0 top-17 z-20 w-44",
          "border-1 origin-top scale-y-0 transform-gpu rounded-md rounded-t-none",
          "transition-all duration-200 ease-in-out group-hover:visible group-hover:scale-y-100 group-hover:opacity-100"
        )}
      >
        <button
          className="border-nav-stroke text-neutral-gray hover:text-nav-text-hover-active flex w-full cursor-pointer items-center gap-2 border-t px-6 py-4 first:border-t-0"
          onClick={goToProfile}
        >
          <User className="h-4 w-4" />
          Profile
        </button>
        <button
          className="border-nav-stroke text-neutral-gray hover:text-nav-text-hover-active flex w-full cursor-pointer items-center gap-2 border-t px-6 py-4 first:border-t-0"
          onClick={goToFavorites}
        >
          <Heart className="h-4 w-4" />
          Favorites
        </button>
        <button
          className="border-nav-stroke text-neutral-gray hover:text-nav-text-hover-active flex w-full cursor-pointer items-center gap-2 border-t px-6 py-4 first:border-t-0"
          onClick={() => logout()}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );
}

export { Profile };
