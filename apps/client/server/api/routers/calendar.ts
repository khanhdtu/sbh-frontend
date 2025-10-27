import { createTRPCRouter, publicProcedure } from "@client/server/api/trpc";
import { calendar_v3, google } from "googleapis";
import { z } from "zod";

// const calendarId = process.env.GOOGLE_CALENDAR_ID!;
// const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!;
// const privateKey = process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n");

const clientEmail = "sbh-calendar@sbh-calendar-470302.iam.gserviceaccount.com";
const privateKey =
  "-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQCrgOzKKcmnoLRa\nArSRZpDRnOSveUY6M+cOyQ7QG32RIRh2dDjDRUCLNJZeVlunG6yEwuPHGx80CXZS\naAu0rzT3jw/GkibMQDnkcn0x9tnU9qEw2yuY3kg893e7FMo+MGB+sIg28PekuuzO\njz/DIvNa6RYXo41Z5QhTl+jTOW3Y9wJ34OBMHCirPl6sJJlCIxZIbvgITQvszbI6\nneInF/hguwHZ98+w9BDXTbsRR0GAE1jcFXYCvxRTj98BDmBX3QuOMz0cnIRMkANb\ne1HIbAjoRG34yRRIP1w3tfXgjy466aP3FuHqI22o6GAqjZexqqR70x70D8AzXG9e\nldlZIl9FAgMBAAECggEAIXoGfoW+o5ZWbfV2OqWLIideajQhda347aVoW03qakBM\nDp8sD02+xg1rRpnTxSA9QiLqpExSgG1SZ86AbnH+xE3sFeYkZZ0pz8JbVrvpFE1Z\n9HfroCjPb/scJ2vs+EuoIkKiLBtIM6L7I2zJ1PTHDNlPoyidKE1xHSQbYdOlcgKf\nWWLRFZ39dhPjr15/sIfBLYIVz3zbGJnX8G3VLwANN+ce+1w9GXjzu33v/6x+1ECQ\nnkpvRsJqZOcuV03l772V+48q3dGCcNgVCy7mTsjhzpmbOO3o5wTjkzchZI98hZsZ\nrma/K8T4KbOVjLoTxUEoxEgQf/avM9t38ao+gnNA4QKBgQDbRcBR2sw8Kj3hL3Ok\nF3wjMG8GB6VfyG2lPhngcWCOTfxtatYJLK+Y6tTvP+z1dI4oNyxsKZG0HeEl/5/f\nk+YYTqc4D0WW1WNx1yjWzEHfvog42UatlN1Rj5N6KZ3gGC+o7RB+nKTjgxJ4oDgs\nZAOj9LtdDLa4IuMOwn9MXCkbsQKBgQDIOuEFED5sCYt/EqU6yW0hrQB4ITNh8xFI\npVlhI5ssZeLp1aM43ASRIS3pl88irQHLrYtXnCrr2ur2jUx/jU/q+HE5u7bWr2L2\naSMsQVTYDk0EEtls74/6BmLEzbp2IJKhvy6651oFBDDfa1zscT6e13aY7duf7CjQ\nbC0e1vnl1QKBgAsofoPr1W7OW33FE2ZrR4bm5Q9yfijkoyfAhEKWomo7b7gFssSe\nwITQlmtiXmWTO9SyEhGi/+Yhix6K5pDTDud3wSyqIkltrHTTlSFxHX0MThROgjk9\nFRIcc03JJl6L/IjlH2zB/eYR+nOm+5TOthy2zH4MspOmOtW6cg3ptrHRAoGAUJcy\nPqF9HmrxFKJikrjEDgvd5nwmfEQjLsQup2R3bnVL0aZFXftgczGRkzWhD2nnER22\nufqHZArnC3lv0t8DzaVVnVEqlFpfUKKcn5FkHtoSsZMMpEYAAzhSxLexVx5hJm0W\n1++KUf6P1T0XV6t08uXyPDdwcHvTKaCAwKryRkkCgYBYiwnOhRyvnA2OVQHLpHbj\n3UBu7txrAI0bNqw2hXzU9RkE3Z3Bl8Ohxsy70jx1leJpl8JwIdNEulLjRXCRhzoc\nU//2GIHJ0BKxqBPuNDHgbT+af6cmV1qaxs8Bk8ShWpn0xt0MmjcjcDzn/2j267AM\nP+8zbQZ+B/6BN56kGtmpbA==\n-----END PRIVATE KEY-----\n".replace(
    /\\n/g,
    "\n"
  );

// helper parse link embed
function parseGoogleCalendarEmbedUrl(url: string): { calendarId: string; timeZone?: string } {
  const urlObj = new URL(url);
  const params = new URLSearchParams(urlObj.search);

  let calendarId = "";

  if (params.has("src")) {
    calendarId = params.get("src") ?? "";
  } else if (params.has("cid")) {
    const cid = params.get("cid") ?? "";
    try {
      calendarId = Buffer.from(cid, "base64").toString("utf-8");
    } catch {
      calendarId = cid;
    }
  }

  const timeZone = params.get("ctz") ?? undefined;
  return { calendarId, timeZone };
}

export const calendarRouter = createTRPCRouter({
  listEvents: publicProcedure
    .input(
      z.object({
        url: z.string(),
        timeMax: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      // TODO: this should cache for better performance
      const { url, timeMax } = input;
      const { calendarId } = parseGoogleCalendarEmbedUrl(url);

      const auth = new google.auth.JWT({
        email: clientEmail,
        key: privateKey,
        scopes: ["https://www.googleapis.com/auth/calendar.readonly"],
      });

      const calendar = google.calendar({ version: "v3", auth });

      const allEvents: calendar_v3.Schema$Event[] = [];
      let pageToken: string | undefined = undefined;

      do {
        const res: calendar_v3.Schema$Events = (
          await calendar.events.list({
            calendarId,
            timeMin: new Date().toISOString(),
            timeMax,
            singleEvents: true,
            orderBy: "startTime",
            pageToken,
          })
        ).data;

        if (res.items) {
          allEvents.push(...res.items);
        }

        pageToken = res.nextPageToken ?? undefined;
      } while (pageToken);

      return allEvents.map((event) => ({
        id: event.id,
        summary: event.summary || "",
        description: event.description || "",
        start: event.start?.dateTime || event.start?.date || null,
        end: event.end?.dateTime || event.end?.date || null,
        location: event.location || "",
      }));
    }),
  insertEvent: publicProcedure
    .input(
      z.object({
        url: z.string(),
        summary: z.string(),
        description: z.string().optional(),
        start: z.string(),
        end: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const { url, summary, description, start, end } = input;
      const { calendarId } = parseGoogleCalendarEmbedUrl(url);

      const auth = new google.auth.JWT({
        email: clientEmail,
        key: privateKey,
        scopes: ["https://www.googleapis.com/auth/calendar.events"],
      });

      const calendar = google.calendar({ version: "v3", auth });

      const res = await calendar.events.insert({
        calendarId,
        requestBody: {
          summary,
          description,
          start: { dateTime: start },
          end: { dateTime: end },
        },
      });

      return {
        id: res.data.id,
        htmlLink: res.data.htmlLink,
        status: res.data.status,
      };
    }),
});
