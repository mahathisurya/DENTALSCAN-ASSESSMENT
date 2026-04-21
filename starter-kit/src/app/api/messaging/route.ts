import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * CHALLENGE: MESSAGING SYSTEM
 * 
 * Your goal is to build a basic communication channel between the Patient and Dentist.
 * 1. Implement the POST handler to save a new message into a Thread.
 * 2. Implement the GET handler to retrieve message history for a given thread.
 * 3. Focus on data integrity and proper relations.
 */

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const threadId = searchParams.get("threadId");
    const patientId = searchParams.get("patientId");

    if (threadId) {
      const thread = await prisma.thread.findUnique({
        where: { id: threadId },
        include: {
          messages: {
            orderBy: { createdAt: "asc" },
          },
        },
      });

      if (!thread) {
        return NextResponse.json({ error: "Thread not found" }, { status: 404 });
      }

      return NextResponse.json({ thread, messages: thread.messages });
    }

    if (patientId) {
      const threads = await prisma.thread.findMany({
        where: { patientId },
        include: {
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
        orderBy: { updatedAt: "desc" },
      });

      return NextResponse.json({ threads });
    }

    return NextResponse.json({ error: "Missing threadId or patientId parameter" }, { status: 400 });
  } catch (err) {
    console.error("Messaging GET Error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", details: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { threadId, patientId, content, sender } = body;

    if (!content || !sender) {
      return NextResponse.json(
        { error: "Missing required fields: content and sender" },
        { status: 400 }
      );
    }

    if (!["patient", "dentist"].includes(sender)) {
      return NextResponse.json({ error: "Invalid sender type. Must be 'patient' or 'dentist'" }, { status: 400 });
    }

    let finalThreadId = threadId;

    if (!finalThreadId) {
      if (!patientId) {
        return NextResponse.json(
          { error: "Either threadId or patientId must be provided" },
          { status: 400 }
        );
      }

      const existingThread = await prisma.thread.findFirst({
        where: { patientId },
      });

      if (existingThread) {
        finalThreadId = existingThread.id;
      } else {
        const newThread = await prisma.thread.create({
          data: { patientId },
        });
        finalThreadId = newThread.id;
      }
    }

    const message = await prisma.message.create({
      data: {
        threadId: finalThreadId,
        content,
        sender,
      },
    });

    await prisma.thread.update({
      where: { id: finalThreadId },
      data: { updatedAt: new Date() },
    });

    console.log(`[SUCCESS] New message created in thread ${finalThreadId}`);

    return NextResponse.json({ ok: true, message, threadId: finalThreadId });
  } catch (err) {
    console.error("Messaging API Error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", details: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
