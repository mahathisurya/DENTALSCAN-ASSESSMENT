import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * CHALLENGE: NOTIFICATION SYSTEM
 * 
 * Your goal is to implement a robust notification logic.
 * 1. When a scan is "completed", create a record in the Notification table.
 * 2. Return a success status to the client.
 * 3. Bonus: Handle potential errors (e.g., database connection issues).
 */

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { scanId, userId, status } = body;

    if (!scanId || !userId) {
      return NextResponse.json(
        { error: "Missing required fields: scanId and userId" },
        { status: 400 }
      );
    }

    if (status === "completed") {
      const notification = await prisma.notification.create({
        data: {
          userId,
          title: "Scan Completed",
          message: `Your dental scan (ID: ${scanId}) has been completed successfully. A dentist will review it shortly.`,
          read: false,
        },
      });

      console.log(`[SUCCESS] Notification created for scan ${scanId}:`, notification.id);

      return NextResponse.json({
        ok: true,
        message: "Notification triggered",
        notificationId: notification.id,
      });
    }

    return NextResponse.json({ ok: true, message: "No notification needed for this status" });
  } catch (err) {
    console.error("Notification API Error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", details: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId parameter" }, { status: 400 });
    }

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    const unreadCount = notifications.filter((n) => !n.read).length;

    return NextResponse.json({ notifications, unreadCount });
  } catch (err) {
    console.error("Notification GET Error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", details: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { notificationId } = body;

    if (!notificationId) {
      return NextResponse.json({ error: "Missing notificationId" }, { status: 400 });
    }

    const notification = await prisma.notification.update({
      where: { id: notificationId },
      data: { read: true },
    });

    return NextResponse.json({ ok: true, notification });
  } catch (err) {
    console.error("Notification PATCH Error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", details: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
