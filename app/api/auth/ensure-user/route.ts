import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized - no session email" },
        { status: 401 }
      );
    }

    console.log('Ensure user called for email:', session.user.email);

    // Check if user exists by email
    let user = await prisma.user.findUnique({
      where: { email: session.user.email }
    }).catch(err => {
      console.error('Error finding user:', err);
      return null;
    });

    // Create user if they don't exist
    if (!user) {
      console.log('Creating new user for email:', session.user.email);
      try {
        user = await prisma.user.create({
          data: {
            email: session.user.email,
            name: session.user.name || "",
            image: session.user.image || null,
          }
        });
        console.log('User created successfully:', { id: user.id, email: user.email });
      } catch (createErr: any) {
        console.error("Error creating user:", createErr);
        // If user creation fails, try to find it again (might have been created by another request)
        user = await prisma.user.findUnique({
          where: { email: session.user.email }
        }).catch(() => null);
        
        if (!user) {
          return NextResponse.json(
            { error: "Failed to create user", details: createErr?.message },
            { status: 500 }
          );
        }
        console.log('User already exists (created by concurrent request):', { id: user.id, email: user.email });
      }
    } else {
      console.log('User already exists, updating if needed:', { id: user.id, email: user.email });
      // Update user with latest session info
      try {
        user = await prisma.user.update({
          where: { email: session.user.email },
          data: {
            name: session.user.name || user.name,
            image: session.user.image || user.image,
          }
        });
        console.log('User updated successfully:', { id: user.id, email: user.email });
      } catch (updateErr: any) {
        console.error("Error updating user:", updateErr);
        // If update fails, just return the existing user
      }
    }

    return NextResponse.json({ 
      user, 
      success: true,
      message: 'User ensured in database'
    });
  } catch (error) {
    console.error("Error ensuring user exists:", error);
    return NextResponse.json(
      { error: "Failed to ensure user exists", details: String(error) },
      { status: 500 }
    );
  }
}
