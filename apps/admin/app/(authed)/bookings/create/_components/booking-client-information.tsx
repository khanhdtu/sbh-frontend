"use client";

import { User, ChevronDown, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@workspace/ui/lib/utils";
import { ClientForm } from "@admin/server/api/schemas/client";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { Column, Row } from "@workspace/ui/components/flex";
import { Text } from "@workspace/ui/components/text";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@workspace/ui/components/command";
import { useSearchClients } from "@admin/app/(authed)/bookings/_hooks/search-clients";
import { UseFormReturn } from "react-hook-form";
import { ZForm } from "../../_schemas/z-form";
import { ZClient } from "../../_schemas/z-client";

interface BookingClientInformationProps {
  form: UseFormReturn<ZForm>;
  className?: string;
  client?: ZClient;
}

// Function to truncate long emails for better display
const truncateEmail = (email: string, maxLength: number = 50): string => {
  if (!email || email.length <= maxLength) return email;

  const atIndex = email.indexOf('@');
  if (atIndex === -1) return email;

  const localPart = email.substring(0, atIndex);
  const domainPart = email.substring(atIndex);

  if (localPart.length > maxLength - domainPart.length - 3) {
    const truncatedLocal = localPart.substring(0, maxLength - domainPart.length - 3);
    return `${truncatedLocal}...${domainPart}`;
  }

  return email;
};

export default function BookingClientInformation({ form, className, client }: BookingClientInformationProps) {
  const [selectedClient, setSelectedClient] = useState<ClientForm | null>(client ? client : null);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { clients, searchQuery, setSearchQuery, isLoading } = useSearchClients({
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (client) {
      setSelectedClient(client);
    }
  }, [client]);

  return (
    <Column className={cn("space-y-6", className)}>
      {/* Header */}
      <Row className="items-center justify-between">
        <IconHeading
          icon={<User className="size-5 text-neutral-gray" />}
          text="Client Information"
        />
      </Row>

      {/* Search Bar */}
      <Row className="relative" ref={dropdownRef}>
        <Command className="">
          <CommandInput
            placeholder="Search by Name or Email Address"
            value={searchQuery}
            onValueChange={setSearchQuery}
            onFocus={() => setIsOpen(true)}
          />
          {isLoading && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
            </div>
          )}
          {isOpen && (
            <CommandList className="max-h-60 overflow-auto rounded-md bg-white shadow-lg z-50">
              {clients && clients.length > 0 ? (
                <CommandGroup>
                  {clients.map((client: ClientForm, index: number) => (
                    <CommandItem
                      className="cursor-pointer hover:bg-gray-100"
                      key={index}
                      onSelect={() => {
                        setSelectedClient(client);
                        setSearchQuery(client.name || '');
                        setIsOpen(false); // Close the list when client is selected
                        form.setValue("client", client as any);
                      }}
                    >
                      <Row className="justify-between items-start w-full">
                        <Column className="flex-1">
                          <Text className="font-medium text-gray-900" value={client.name || 'N/A'} />
                          <Text className="text-sm text-gray-500" value={truncateEmail(client.email) || 'N/A'} />
                          {client.companyName && (
                            <Text className="text-sm text-gray-500" value={client.companyName} />
                          )}
                        </Column>
                        <ChevronDown className="size-4 text-gray-400 mt-1" />
                      </Row>
                    </CommandItem>
                  ))}
                </CommandGroup>
              ) : (
                <CommandEmpty>
                  {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                      <Text className="ml-2 text-gray-500" value="Loading clients..." />
                    </div>
                  ) : (
                    <Text className="text-gray-500" value="No clients found" />
                  )}
                </CommandEmpty>
              )}
            </CommandList>
          )}
        </Command>
      </Row>

      {/* Client Details Form */}
      {selectedClient && (
        <Row className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Name Field */}
        <Column className="space-y-2">
          <Text className="text-sm font-medium text-gray-500" value="Name" />
          <Column className="px-3 py-2 bg-gray-100 border border-gray-200 rounded-lg">
            <Text className="text-gray-700" value={selectedClient?.name || "No client selected"} />
          </Column>
        </Column>

        {/* Company Field */}
        <Column className="space-y-2">
          <Text className="text-sm font-medium text-gray-500" value="Company" />
          <Column className="px-3 py-2 bg-gray-100 border border-gray-200 rounded-lg min-h-10">
            <Text className="text-gray-700" value={selectedClient?.companyName || "N/A"} />
          </Column>
        </Column>

        {/* Contact Number Field */}
        <Column className="space-y-2">
          <Text className="text-sm font-medium text-gray-500" value="Contact Number" />
          <Column className="px-3 py-2 bg-gray-100 border border-gray-200 rounded-lg">
            <Text className="text-gray-700" value={selectedClient?.phone || "N/A"} />
          </Column>
        </Column>

        {/* Email Address Field */}
        <Column className="space-y-2">
          <Text className="text-sm font-medium text-gray-700" value="Email Address" />
          <Column className="px-3 py-2 bg-gray-100 border border-gray-200 rounded-lg">
            <Text className="text-gray-700" value={truncateEmail(selectedClient?.email) || "N/A"} />
          </Column>
        </Column>
      </Row>)}
    </Column>
  );
}
