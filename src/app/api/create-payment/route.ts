import { NextRequest, NextResponse } from "next/server";
//import SSLCommerzPayment from "sslcommerz-lts";

export async function POST(req: NextRequest) {
  const { userId, plan = "monthly" } = await req.json();
  const amount = plan === "yearly" ? 18000 : 1500; // Taka

  const tran_id = `shohoj_${Date.now()}`;
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const data = {
    store_id: process.env.SSLCOMMERZ_STORE_ID!,
    store_passwd: process.env.SSLCOMMERZ_SECRET!,
    total_amount: amount,
    currency: "BDT",
    tran_id,
    success_url: `${baseUrl}/success?userId=${userId}&plan=${plan}&tran_id=${tran_id}`,
    fail_url: `${baseUrl}/fail?tran_id=${tran_id}`,
    cancel_url: `${baseUrl}/pricing`,
    cus_name: "User",
    cus_email: "user@example.com", // Replace with dynamic email from auth
    cus_add1: "Dhaka",
    cus_phone: "01xxxxxxxxx", // Replace with dynamic phone
    product_name: `Shohoj AI ${plan}`,
    product_category: "Digital Subscription",
    is_sandbox: process.env.NODE_ENV === "development",
  };

  try {
//    const sslcz = new SSLCommerzPayment(process.env.SSLCOMMERZ_STORE_ID!, process.env.SSLCOMMERZ_API_KEY!);
//    const initData = await sslcz.init(data);
//    return NextResponse.json({ GatewayPageURL: initData.GatewayPageURL });
  } catch (error) {
    return NextResponse.json({ error: "Payment initialization failed" }, { status: 500 });
  }
}