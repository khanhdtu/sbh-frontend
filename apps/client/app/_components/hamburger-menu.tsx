import { useLogout, useUser } from "@client/app/_hooks/session";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/sheet";
import { Menu } from "lucide-react";
import Link from "next/link";

interface Props {
  links: { label: string; href: string }[];
}
export function HamburgerMenu({ links }: Props) {
  const { user } = useUser();
  const logout = useLogout();

  return (
    <Sheet>
      <SheetTrigger>
        <Menu className="size-6" />
      </SheetTrigger>
      <SheetContent side="top">
        <SheetHeader>
          <SheetTitle>SBH</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-2 px-6 py-4">
          {links.map(({ href, label }) => (
            <Link className="cursor-pointer text-dark-grey hover:underline" key={href} href={href}>
              {label}
            </Link>
          ))}
          {user ? (
            <>
              <button
                className="flex items-center gap-2 text-dark-grey hover:text-black"
                onClick={() => logout()}
              >
                Logout
              </button>
            </>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
