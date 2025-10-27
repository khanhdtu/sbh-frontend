import { promotionRouter } from "@admin/server/api/routers/promotion";
import { createCallerFactory, createTRPCRouter } from "@admin/server/api/trpc";

import { adminRouter } from "./routers/admin";
import { authRouter } from "./routers/auth";
import { bookingRouter } from "./routers/booking";
import { bookingTransactionRouter } from "./routers/booking-transaction";
import { calendarRouter } from "./routers/calendar";
import { cateringMenuRouter } from "./routers/catering-menu";
import { cateringSubMenuRouter } from "./routers/catering-sub-menu";
import { changeHistoryRouter } from "./routers/change-history";
import { clientRouter } from "./routers/client";
import { commonCodeRouter } from "./routers/common-code";
import { amenityRouter } from "./routers/content/amenity";
import { blogPostRouter } from "./routers/content/blog-post";
import { contentRouter } from "./routers/content/content";
import { eventPostRouter } from "./routers/content/event-post";
import { otherPostRouter } from "./routers/content/other-post";
import { servicePostRouter } from "./routers/content/service-post";
import { vesselPostRouter } from "./routers/content/vessel-post";
import { eventRouter } from "./routers/event";
import { eventHolidayRouter } from "./routers/event-holiday";
import { extraRouter } from "./routers/extra";
import { mediaRouter } from "./routers/media";
import { menuChefRouter } from "./routers/menu-chef";
import { menuConfigRouter } from "./routers/menu-config";
import { menuItemRouter } from "./routers/menu-items";
import { menusBeverageRouter } from "./routers/menus-beverage";
import { menusCateringRouter } from "./routers/menus-catering";
import { postCharterCheckRouter } from "./routers/post-charter";
import { roleRouter } from "./routers/role";
import { staffRouter } from "./routers/staff";
import { stripeRouter } from "./routers/stripe";
import { userRouter } from "./routers/user";
import { vesselRouter } from "./routers/vessel";
import { wharvesRouter } from "./routers/wharf";
import { xeroRouter } from "./routers/xero";

export const appRouter = createTRPCRouter({
  auth: authRouter,
  admin: adminRouter,
  user: userRouter,
  promotion: promotionRouter,
  menusBeverage: menusBeverageRouter,
  menuItem: menuItemRouter,
  cateringMenu: cateringMenuRouter,
  cateringSubMenu: cateringSubMenuRouter,
  menusCatering: menusCateringRouter,
  menuConfig: menuConfigRouter,
  menuChef: menuChefRouter,
  event: eventRouter,
  eventHoliday: eventHolidayRouter,
  roles: roleRouter,
  clientUser: clientRouter,
  extra: extraRouter,
  vessel: vesselRouter,
  content: contentRouter,
  media: mediaRouter,
  blogPost: blogPostRouter,
  servicePost: servicePostRouter,
  eventPost: eventPostRouter,
  otherPost: otherPostRouter,
  vesselPost: vesselPostRouter,
  commonCode: commonCodeRouter,
  wharves: wharvesRouter,
  amenity: amenityRouter,
  booking: bookingRouter,
  calendar: calendarRouter,
  staff: staffRouter,
  bookingTransaction: bookingTransactionRouter,
  postCharter: postCharterCheckRouter,
  stripe: stripeRouter,
  changeHistory: changeHistoryRouter,
  xero: xeroRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

export const createCaller = createCallerFactory(appRouter);
