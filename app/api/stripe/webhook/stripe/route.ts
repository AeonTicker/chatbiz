import { NextResponse, NextRequest } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { createClient } from "@/utils/supabase/server";
import configFile from "@/config";
import { findCheckoutSession } from "@/lib/stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is not defined in the environment variables.");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-02-24.acacia",
  typescript: true,
});
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const body = await req.text();
  const signature = (await headers()).get("stripe-signature");
  let event;

  if (!signature) {
    console.error("Missing stripe-signature header");
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  try {
    if (!webhookSecret) {
      throw new Error("STRIPE_WEBHOOK_SECRET is not defined in the environment variables.");
    }
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error(`Webhook signature verification failed. ${(err as Error).message}`);
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const stripeObject: Stripe.Checkout.Session = event.data.object as Stripe.Checkout.Session;
        const session = stripeObject.line_items ? stripeObject : await findCheckoutSession(stripeObject.id);

        const customerId = session?.customer;
        const priceId = session?.line_items?.data.length && session.line_items.data[0].price ? session.line_items.data[0].price.id : null;
        const userId = stripeObject.client_reference_id;
        const plan = configFile.stripe.plans.find((p) => p.priceId === priceId);

        if (!plan) break;

        const { data: userRecord, error } = await supabase.from("users").select("*").eq("id", userId).single();

        if (error || !userRecord) {
          console.error("No user found");
          throw new Error("No user found");
        }

        await supabase.from("users").update({
          priceId,
          customerId,
          hasAccess: true,
        }).eq("id", userId);

        break;
      }

      case "customer.subscription.deleted": {
        const stripeObject: Stripe.Subscription = event.data.object as Stripe.Subscription;
        const subscription = await stripe.subscriptions.retrieve(stripeObject.id);
        const { data: userRecord } = await supabase.from("users").select("*").eq("customerId", subscription.customer).single();

        if (userRecord) {
          await supabase.from("users").update({ hasAccess: false }).eq("customerId", subscription.customer);
        }
        break;
      }

      case "invoice.paid": {
        const stripeObject: Stripe.Invoice = event.data.object as Stripe.Invoice;
        const priceId = stripeObject.lines.data[0]?.price?.id ?? null;
        const customerId = stripeObject.customer;

        const { data: userRecord } = await supabase.from("users").select("*").eq("customerId", customerId).single();

        if (userRecord && userRecord.priceId === priceId && customerId) {
          await supabase.from("users").update({ hasAccess: true }).eq("customerId", customerId);
        }
        break;
      }

      case "invoice.payment_failed": {
        const stripeObject: Stripe.Invoice = event.data.object as Stripe.Invoice;
        const customerId = stripeObject.customer;
        
        if (customerId) {
          await supabase.from("users").update({ hasAccess: false }).eq("customerId", customerId);
        }
        break;
      }

      default:
    }
  } catch (e) {
    console.error("Stripe error: ", (e as Error).message);
  }

  return NextResponse.json({});
}
