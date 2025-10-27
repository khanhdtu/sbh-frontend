import { postRouter } from "@client/server/api/routers/post";
import { createCallerFactory, createTRPCRouter } from "@client/server/api/trpc";

import { authRouter } from "./routers/auth";
import { blogPostRouter } from "./routers/blog-post";
import { bookingRouter } from "./routers/booking";
import { bookingTransactionRouter } from "./routers/booking-transaction";
import { calendarRouter } from "./routers/calendar";
import { cateringMenuRouter } from "./routers/catering-menu";
import { clientContactRouter } from "./routers/clientContact";
import { commonCodeRouter } from "./routers/common-code";
import { eventPostRouter } from "./routers/content/event-post";
import { otherPostRouter } from "./routers/content/other-post";
import { servicePostRouter } from "./routers/content/service-post";
import { vesselPostRouter } from "./routers/content/vessel-post";
import { eventHolidayRouter } from "./routers/event-holiday";
import { extraRouter } from "./routers/extra";
import { helpAndSupportRouter } from "./routers/help-and-support";
import { menusBeverageRouter } from "./routers/menus-beverage";
import { menusCateringRouter } from "./routers/menus-catering";
import { promotionRouter } from "./routers/promotion";
import { requestAvailabilityRouter } from "./routers/request-availability";
import { staffRouter } from "./routers/staff";
import { stripeRouter } from "./routers/stripe";
import { userRouter } from "./routers/user";
import { vesselRouter } from "./routers/vessel";
import { wharvesRouter } from "./routers/wharf";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  auth: authRouter,
  blogPost: blogPostRouter,
  user: userRouter,
  post: postRouter,
  clientContact: clientContactRouter,
  commonCode: commonCodeRouter,
  vessel: vesselRouter,
  vesselPost: vesselPostRouter,
  servicePost: servicePostRouter,
  eventPost: eventPostRouter,
  otherPost: otherPostRouter,
  booking: bookingRouter,
  wharves: wharvesRouter,
  menusBeverage: menusBeverageRouter,
  cateringMenu: menusCateringRouter,
  extra: extraRouter,
  cateringMenus: cateringMenuRouter,
  calendar: calendarRouter,
  bookingTransaction: bookingTransactionRouter,
  stripe: stripeRouter,
  staff: staffRouter,
  eventHoliday: eventHolidayRouter,
  helpAndSupport: helpAndSupportRouter,
  promotion: promotionRouter,
  requestAvailability: requestAvailabilityRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);
