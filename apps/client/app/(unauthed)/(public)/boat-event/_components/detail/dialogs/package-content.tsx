import { PartialCateringMenu } from "@workspace/schemas/api-response";
import type { PackagesAndTickets } from "@workspace/schemas/vessel";
// import { useVesselForm } from "../../_hooks/vessel-form";
import { Vessel } from "@workspace/schemas/vessel";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cva } from "class-variance-authority";
import { Grid2x2Plus, Info, type LucideIcon, Ship, Utensils } from "lucide-react";

interface Props {
  data: PackagesAndTickets;
  vessel: Vessel;
}
export function PackageContent({ data, vessel }: Props) {
  type GenInfoCell = {
    title: string;
    get: () => string;
    span?: 1 | 2;
  };
  const genInfo: GenInfoCell[] = [
    { title: "Package", get: () => data.namePackages, span: 2 },
    {
      title: "Public Holiday",
      get: () => data.eventAndHoliday?.name ?? "",
      span: 2,
    },
    {
      title: "Start Time",
      get: () => `${String(data.startTime).padStart(2, "0")}:00`,
    },
    { title: "Duration (hours)", get: () => `${data.duration} hour(s)` },
    {
      title: "Maximum no. of Guest allowed",
      get: () => data.maximumNoOfGuest.toString(),
    },
    { title: "Package Price (USD)", get: () => `$ ${data.price}` },
  ];

  const pickupWharfs = data?.wharfs.filter((e) => e.type === "PICKUP") ?? [];
  const dropoffWharfs = data?.wharfs.filter((e) => e.type === "DROPOFF") ?? [];

  return (
    <div className="flex flex-col gap-8">
      <Header title="General Information" icon={Info} />

      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {genInfo.map(({ get, title, span = 1 }) => (
          <GeneralInfoRow key={title} title={title} content={get()} span={span} />
        ))}
      </div>

      <div className="">Pickup & Drop-off</div>
      <div className="grid grid-cols-2 gap-4 rounded-md bg-off-white p-6">
        <GeneralInfoRow
          title="Preferred Pickup Wharf"
          content={data?.pickupWharf.displayName ?? ""}
          span={1}
        />
        <GeneralInfoRow
          title="Preferred Drop-off Wharf"
          content={data?.dropoffWharf.displayName ?? ""}
          span={1}
        />
      </div>

      {pickupWharfs.length ? (
        <div id="pickup-block" className="flex flex-col gap-4 rounded-md bg-off-white p-6">
          {pickupWharfs.map((wharf, i) => (
            <div className="grid grid-cols-2 gap-4" key={i.toString()}>
              <GeneralInfoRow
                title={`Additional Pickup Wharf ${i + 1}`}
                content={wharf?.wharf?.displayName ?? ""}
                span={1}
              />
              <GeneralInfoRow
                title={`Additional Pickup Time ${i + 1}`}
                content={`${String(wharf.Time).padStart(2, "0")}:00`}
                span={1}
              />
            </div>
          ))}
        </div>
      ) : null}

      {dropoffWharfs.length ? (
        <div id="dropoff-block" className="flex flex-col gap-4 rounded-md bg-off-white p-6">
          {data?.wharfs
            .filter((e) => e.type === "DROPOFF")
            .map((wharf, i) => (
              <div className="grid grid-cols-2 gap-4" key={i.toString()}>
                <GeneralInfoRow
                  title={`Additional Drop-off Wharf ${i + 1}`}
                  content={wharf?.wharf?.displayName ?? ""}
                  span={1}
                />
                <GeneralInfoRow
                  title={`Additional Drop-off Time ${i + 1}`}
                  content={`${String(wharf.Time).padStart(2, "0")}:00`}
                  span={1}
                />
              </div>
            ))}
        </div>
      ) : null}

      <GeneralInfoRow title="Remarks" content={data.remarks ?? ""} span={2} />

      <Header title="Vessel Services" icon={Ship} />
      <VesselServiceTable data={data} />

      <Header title="Catering & Beverage" icon={Utensils} />
      <CateringBeverageTable data={data} vessel={vessel} />

      <Header title="Additional Services" icon={Grid2x2Plus} />
      <ExtraServiceTable data={data} />
    </div>
  );
}

interface GeneralInfoRowProps {
  title: string;
  content: string;
  span: 1 | 2;
}
function GeneralInfoRow({ content, span, title }: GeneralInfoRowProps) {
  const variants = cva("flex gap-2", {
    variants: {
      span: { 1: "", 2: "col-span-2" },
    },
  });
  return (
    <div className={variants({ span })}>
      <div className="w-[220px] text-neutral-gray">{title}</div>
      <div className="flex-1">{content}</div>
    </div>
  );
}

function Header({ title, icon: Icon }: { title: string; icon: LucideIcon }) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex size-8 items-center justify-center rounded-full border border-white-stroke">
        <Icon className="size-5 text-neutral-gray" />
      </div>
      <span className="text-lg">{title}</span>
    </div>
  );
}

function VesselServiceTable({ data }: { data: PackagesAndTickets }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name/ Description</TableHead>
          <TableHead className="w-1/5">Quantity</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.services.map(({ serviceName, quantity, description }) => (
          <TableRow key={serviceName}>
            <TableCell>
              <div className="flex flex-col gap-2">
                <span className="whitespace-break-spaces font-semibold">{serviceName}</span>
                {description.length ? (
                  <span className="whitespace-break-spaces text-neutral-gray text-xs">
                    {description}
                  </span>
                ) : null}
              </div>
            </TableCell>
            <TableCell>{quantity}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function CateringBeverageTable({ data, vessel }: { data: PackagesAndTickets; vessel: Vessel }) {
  const fullMenus = vessel?.foodAndBeverages?.cateringMenus ?? [];

  const enrichedCaterings = (data.caterings ?? []).map((item) => {
    const full = fullMenus.find((c: any) => {
      const menu = c.cateringMenu ?? c;
      return menu.id === item.cateringMenu.id;
    });

    const fullMenu = (full?.cateringMenu ?? full) as PartialCateringMenu;
    const menuItems = Array.isArray(fullMenu?.menuItems) ? fullMenu.menuItems : [];

    return {
      ...item,
      cateringMenu: {
        ...item.cateringMenu,
        menuItems: menuItems,
      },
    };
  });

  //beverage
  const fullMenusBeverage = vessel?.foodAndBeverages?.beverageMenus ?? [];

  const enrichedBeverages = (data.beverages ?? []).map((item) => {
    const full = fullMenusBeverage.find((b) => b.id === item.beverageMenu.id);
    const menuItems = Array.isArray(full?.menuItems) ? full.menuItems : [];

    return {
      ...item,
      beverageMenu: {
        ...item.beverageMenu,
        menuItems: menuItems,
      },
    };
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="font-semibold">Catering</div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Menu</TableHead>
            <TableHead>Name / Description</TableHead>
            <TableHead className="w-1/5 text-right">Quantity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {enrichedCaterings.map((item) => {
            const parsed = (() => {
              try {
                return JSON.parse(item.itemSelected);
              } catch {
                return {};
              }
            })();

            const itemsMap: Record<string, { quantity: number; selectedKeys: string[] }> =
              parsed.items || {};

            const menu = item.cateringMenu as PartialCateringMenu;
            const menuItems = menu.menuItems ?? [];

            const selectedMenuItems = menuItems.filter(
              (menuItem: any) => itemsMap?.[menuItem.uuid]
            );

            return selectedMenuItems.length > 0 ? (
              selectedMenuItems.map((menuItem: any, i: number) => {
                const menuItemData = itemsMap[menuItem.uuid];
                const quantity = menuItemData?.quantity ?? 1;

                return (
                  <TableRow key={`${menu.id}-${menuItem.uuid}`}>
                    {i === 0 && (
                      <TableCell
                        className="align-top font-medium"
                        rowSpan={selectedMenuItems.length}
                      >
                        {menu.menuName}
                      </TableCell>
                    )}

                    <TableCell className="text-sm align-top">
                      <p className="font-medium mb-1">{menuItem.name}</p>
                      {menuItem.description && (
                        <p className="text-xs text-muted">{menuItem.description}</p>
                      )}
                    </TableCell>

                    <TableCell className="align-top text-right">{quantity}</TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow key={`empty-${menu.id}`}>
                <TableCell className="align-top font-medium">{menu.menuName}</TableCell>
                <TableCell className="text-sm align-top italic text-muted">
                  No selected items
                </TableCell>
                <TableCell className="align-top text-right">0</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <div className="font-semibold">Beverage</div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name/ Description</TableHead>
            <TableHead className="w-1/5">Quantity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {enrichedBeverages.map((item) => {
            const parsed = (() => {
              try {
                return JSON.parse(item.itemSelected);
              } catch {
                return {};
              }
            })();
            const itemsMap: Record<string, { quantity: number; selectedKeys: string[] }> =
              parsed.items || {};

            const menu = item.beverageMenu;
            const menuItems = menu.menuItems ?? [];

            const selectedMenuItems = menuItems.filter((menuItem: any) => itemsMap?.[menuItem.id]);

            return selectedMenuItems.length > 0 ? (
              selectedMenuItems.map((menuItem: any, i: number) => {
                const menuItemData = itemsMap[menuItem.id];
                const quantity = menuItemData?.quantity ?? 1;

                return (
                  <TableRow key={`${menu.id}-${menuItem.id}`}>
                    {i === 0 && (
                      <TableCell
                        className="align-top font-medium"
                        rowSpan={selectedMenuItems.length}
                      >
                        {menu.menuName}
                      </TableCell>
                    )}

                    <TableCell className="text-sm align-top">
                      <p className="font-medium mb-1">{menuItem.name}</p>
                      {menuItem.description && (
                        <p className="text-xs text-muted">{menuItem.description}</p>
                      )}
                    </TableCell>

                    <TableCell className="align-top text-right">{quantity}</TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow key={`empty-${menu.id}`}>
                <TableCell className="align-top font-medium">{menu.menuName}</TableCell>
                <TableCell className="text-sm align-top italic text-muted">
                  No selected items
                </TableCell>
                <TableCell className="align-top text-right">0</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <div className="font-semibold">Other</div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name/ Description</TableHead>
            <TableHead className="w-1/5">Quantity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.others?.map((service) => (
            <TableRow key={service.name}>
              <TableCell className="font-semibold">{service.name}</TableCell>
              <TableCell>{service.quantity}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function ExtraServiceTable({ data }: { data: PackagesAndTickets }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name/ Description</TableHead>
          <TableHead className="w-1/5">Quantity</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.additionalServices.map((service) => (
          <TableRow key={service.extra.documentId}>
            <TableCell className="font-semibold">{service.extra.extra_name}</TableCell>
            <TableCell>{service.quantity}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
