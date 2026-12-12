/**
 * Owner notification for a new booking.
 *
 * Two channels, both optional and both configured by environment:
 *  - WhatsApp Cloud API (WHATSAPP_TOKEN + WHATSAPP_PHONE_ID + OWNER_WHATSAPP_TO): real automatic
 *    delivery to the manager's WhatsApp. Needs a Meta business app and a dedicated number.
 *  - Resend-compatible HTTP mail (NOTIFY_EMAIL_KEY + NOTIFY_EMAIL_FROM + OWNER_EMAIL): free tier.
 *
 * Neither configured is a normal state: the booking is already in the admin, live, on the owner's
 * phone. This function then does nothing and says so in the log.
 */
type Booking = {
  restaurantName: string;
  bookingId: string;
  name: string;
  phone: string;
  party: number;
  date: string;
  time: string;
  notes: string;
};

export function bookingMessage(b: Booking) {
  return [
    `New table request - ${b.restaurantName}`,
    `${b.name} · ${b.phone}`,
    `${b.party} people · ${b.date} · ${b.time}`,
    b.notes ? `Note: ${b.notes}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function notifyOwner(b: Booking) {
  const text = bookingMessage(b);
  const tasks: Promise<unknown>[] = [];

  const waToken = process.env.WHATSAPP_TOKEN;
  const waPhoneId = process.env.WHATSAPP_PHONE_ID;
  const waTo = process.env.OWNER_WHATSAPP_TO;
  if (waToken && waPhoneId && waTo) {
    tasks.push(
      fetch(`https://graph.facebook.com/v21.0/${waPhoneId}/messages`, {
        method: "POST",
        headers: { authorization: `Bearer ${waToken}`, "content-type": "application/json" },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: waTo,
          type: "text",
          text: { body: text },
        }),
      }).then((r) => {
        if (!r.ok) console.error("whatsapp notify status", r.status);
      })
    );
  }

  const mailKey = process.env.NOTIFY_EMAIL_KEY;
  const mailFrom = process.env.NOTIFY_EMAIL_FROM;
  const mailTo = process.env.OWNER_EMAIL;
  if (mailKey && mailFrom && mailTo) {
    tasks.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${mailKey}`, "content-type": "application/json" },
        body: JSON.stringify({ from: mailFrom, to: [mailTo], subject: `New table request - ${b.restaurantName}`, text }),
      }).then((r) => {
        if (!r.ok) console.error("email notify status", r.status);
      })
    );
  }

  if (tasks.length === 0) {
    console.log("booking saved; no external notifier configured (admin realtime is the channel)");
    return;
  }
  await Promise.allSettled(tasks);
}
