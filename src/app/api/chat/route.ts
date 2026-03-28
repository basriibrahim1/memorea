import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/db';
import { chatConversations, chatMessages, users } from '@/db/schema';
import { eq, desc, and, or, asc } from 'drizzle-orm';

// GET /api/chat - Get conversations for current user
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const convId = searchParams.get('conversationId');

    // Get user info to check if admin
    const user = await db.query.users.findFirst({
      where: eq(users.id, session.user.id),
    });

    const isAdmin = user?.role === 'admin';

    // Get specific conversation with messages
    if (convId) {
      // For admin, check if they have access (all conversations)
      // For user, check if it's their conversation
      const conversation = await db.query.chatConversations.findFirst({
        where: isAdmin
          ? eq(chatConversations.id, convId)
          : or(
              eq(chatConversations.id, convId),
              eq(chatConversations.userId, session.user.id)
            ),
      });

      if (!conversation) {
        return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
      }

      // Get messages for this conversation
      const messages = await db.query.chatMessages.findMany({
        where: eq(chatMessages.conversationId, convId),
        orderBy: [asc(chatMessages.createdAt)],
      });

      // Get reply-to messages for context
      const messagesWithReplies = await Promise.all(
        messages.map(async (msg) => {
          if (msg.replyTo) {
            const replyToMsg = await db.query.chatMessages.findFirst({
              where: eq(chatMessages.id, msg.replyTo),
            });
            return { ...msg, replyToMessage: replyToMsg };
          }
          return msg;
        })
      );

      // Mark messages as read (only for non-sender)
      await db.update(chatMessages)
        .set({ isRead: true })
        .where(
          and(
            eq(chatMessages.conversationId, convId),
            eq(chatMessages.isRead, false),
            eq(chatMessages.senderRole, conversation.userId === session.user.id ? 'admin' : 'user')
          )
        );

      return NextResponse.json({
        ...conversation,
        messages: messagesWithReplies,
        isAdmin,
      });
    }

    // Get all conversations
    let conversations;
    
    if (isAdmin) {
      // Admin sees all conversations
      conversations = await db.query.chatConversations.findMany({
        orderBy: [desc(chatConversations.updatedAt)],
      });
    } else {
      // Regular user sees only their conversations
      conversations = await db.query.chatConversations.findMany({
        where: eq(chatConversations.userId, session.user.id),
        orderBy: [desc(chatConversations.updatedAt)],
      });
    }

    // Get latest message for each conversation
    const conversationsWithMessages = await Promise.all(
      conversations.map(async (conv) => {
        const latestMessage = await db.query.chatMessages.findFirst({
          where: eq(chatMessages.conversationId, conv.id),
          orderBy: [desc(chatMessages.createdAt)],
        });
        return {
          ...conv,
          messages: latestMessage ? [latestMessage] : [],
          isAdmin,
        };
      })
    );

    return NextResponse.json(conversationsWithMessages);
  } catch (error) {
    console.error('Error fetching chat:', error);
    return NextResponse.json(
      { error: 'Failed to fetch chat' },
      { status: 500 }
    );
  }
}

// POST /api/chat - Create new conversation or send message
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { conversationId: existingConvId, message, subject, replyTo } = body;

    const user = await db.query.users.findFirst({
      where: eq(users.id, session.user.id),
    });

    const isAdmin = user?.role === 'admin';
    const now = new Date().toISOString();

    // Send message to existing conversation
    if (existingConvId) {
      // Verify user has access to conversation
      const conversation = await db.query.chatConversations.findFirst({
        where: isAdmin
          ? eq(chatConversations.id, existingConvId)
          : or(
              eq(chatConversations.id, existingConvId),
              eq(chatConversations.userId, session.user.id)
            ),
      });

      if (!conversation) {
        return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
      }

      const messageId = `msg_${Date.now()}`;
      
      await db.insert(chatMessages).values({
        id: messageId,
        conversationId: existingConvId,
        senderId: session.user.id,
        senderRole: isAdmin ? 'admin' : 'user',
        message,
        replyTo: replyTo || null,
        isRead: false,
        createdAt: now,
      });

      // Update conversation updated_at
      await db.update(chatConversations)
        .set({ updatedAt: now, closedAt: null })
        .where(eq(chatConversations.id, existingConvId));

      return NextResponse.json({ success: true, messageId });
    }

    // Create new conversation (users only)
    if (isAdmin) {
      return NextResponse.json({ error: 'Admins cannot start new conversations' }, { status: 400 });
    }

    if (!message) {
      return NextResponse.json({ error: 'Message required' }, { status: 400 });
    }

    const newConversationId = `conv_${Date.now()}`;
    const messageId = `msg_${Date.now()}`;

    // Create conversation
    await db.insert(chatConversations).values({
      id: newConversationId,
      userId: session.user.id,
      adminId: null,
      status: 'open',
      subject: subject || 'Support Request',
      createdAt: now,
      updatedAt: now,
      closedAt: null,
    });

    // Create first message
    await db.insert(chatMessages).values({
      id: messageId,
      conversationId: newConversationId,
      senderId: session.user.id,
      senderRole: 'user',
      message,
      replyTo: null,
      isRead: false,
      createdAt: now,
    });

    return NextResponse.json({ 
      success: true, 
      conversationId: newConversationId,
      messageId 
    });
  } catch (error) {
    console.error('Error creating chat:', error);
    return NextResponse.json(
      { error: 'Failed to create chat' },
      { status: 500 }
    );
  }
}

// PATCH /api/chat - Update conversation (close, assign admin)
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.id, session.user.id),
    });

    if (user?.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const { conversationId, status, adminId } = body;

    if (!conversationId) {
      return NextResponse.json({ error: 'Conversation ID required' }, { status: 400 });
    }

    const updates: Record<string, any> = {
      updatedAt: new Date().toISOString(),
    };

    if (status) {
      updates.status = status;
      if (status === 'closed') {
        updates.closedAt = new Date().toISOString();
      } else {
        updates.closedAt = null;
      }
    }

    if (adminId !== undefined) {
      updates.adminId = adminId;
    }

    await db.update(chatConversations)
      .set(updates)
      .where(eq(chatConversations.id, conversationId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating chat:', error);
    return NextResponse.json(
      { error: 'Failed to update chat' },
      { status: 500 }
    );
  }
}
