// src/app/success/page.tsx
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firestore"; // Replace ../../lib/firestore with this
import { doc, setDoc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const tran_id = url.searchParams.get("tran_id");
  const status = url.searchParams.get("status");
  const userId = url.searchParams.get("userId"); // Pass userId via success_url query param

  if (!tran_id || !status || !userId || status !== "VALID") {
    return NextResponse.json({ error: "Invalid payment response" }, { status: 400 });
  }

  try {
    // Validate transaction with SSLCOMMERZ (optional, using API or local validation)
    const userDocRef = doc(db, "userProfiles", userId);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Update Firestore with subscription details
    await setDoc(
      userDocRef,
      {
        isSubscribed: true,
        plan: url.searchParams.get("plan") || "monthly",
        startDate: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );

    return new NextResponse(
      `<html><body><h1>Payment Successful!</h1><p>Thank you for subscribing to Shohoj AI. Redirecting...</p><script>window.location.href = "/"; setTimeout(() => window.location.href = "/", 3000);</script></body></html>`,
      { status: 200, headers: { "Content-Type": "text/html" } }
    );
  } catch (error) {
    console.error("Success page error:", error);
    return NextResponse.json({ error: "Failed to process payment" }, { status: 500 });
  }
}