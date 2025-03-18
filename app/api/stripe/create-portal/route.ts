import { NextResponse, NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { createCustomerPortal } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    if (!body.returnUrl) {
      return NextResponse.json(
        { error: "Return URL is required" },
        { status: 400 }
      );
    }

    const { data: userRecord, error: userError } = await supabase
      .from("users")
      .select("customerId")
      .eq("id", user.id)
      .single();

    if (userError || !userRecord?.customerId) {
      return NextResponse.json(
        { error: "You don't have a billing account yet. Make a purchase first." },
        { status: 400 }
      );
    }

    const stripePortalUrl = await createCustomerPortal({
      customerId: userRecord.customerId,
      returnUrl: body.returnUrl,
    });

    return NextResponse.json({ url: stripePortalUrl });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e instanceof Error ? e.message : "An unknown error occurred" }, { status: 500 });
  }
}