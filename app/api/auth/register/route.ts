import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    // Check if user already exists
    let existingUser = null;
    try {
      existingUser = await prisma.user.findUnique({
        where: { email },
      });
    } catch (err) {
      console.log("Error finding user:", err);
    }

    if (existingUser) {
      return NextResponse.json({ message: "User with this email already exists" }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user - if it fails due to transactions, try without related data
    let newUser = null;
    try {
      newUser = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
        },
      });
    } catch (createErr: any) {
      console.error("Error creating user:", createErr?.message);
      // If transaction error, the user might already exist from a failed attempt
      // Try to find it again
      try {
        newUser = await prisma.user.findUnique({
          where: { email },
        });
        if (!newUser) throw createErr;
      } catch {
        throw createErr;
      }
    }

    return NextResponse.json(
      { 
        message: "User registered successfully", 
        user: { id: newUser.id, name: newUser.name, email: newUser.email },
        redirect: "/dashboard"
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error?.message || error);
    return NextResponse.json({ message: error?.message || "An error occurred during registration" }, { status: 500 });
  }
}
