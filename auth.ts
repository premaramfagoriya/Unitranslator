import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    Credentials({
      name: "Guest Login",
      credentials: {
        email: { label: "Email for Testing", type: "email", placeholder: "test@example.com" },
        password: { label: "Password (any)", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        
        let user = await prisma.user.findUnique({
          where: { email: credentials.email as string }
        });

        if (!user || !user.password) {
          throw new Error("User not found or incorrect credential configuration.");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) return null;
        
        return user;
      }
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account, profile, email, credentials }) {
      // For OAuth providers (Google), ensure user and account exist in database
      if (account?.provider === 'google' && profile?.email && account.providerAccountId) {
        try {
          // First, ensure the user exists (upsert pattern)
          let dbUser = await prisma.user.findUnique({
            where: { email: profile.email }
          });

          if (!dbUser) {
            dbUser = await prisma.user.create({
              data: {
                email: profile.email,
                name: profile.name || '',
                image: (profile.image as string | null) || null,
              }
            });
            console.log('Created new Google user:', { id: dbUser.id, email: dbUser.email });
          } else {
            // Update user info if it changed
            dbUser = await prisma.user.update({
              where: { email: profile.email },
              data: {
                name: profile.name || dbUser.name,
                image: (profile.image as string | null) || dbUser.image,
              }
            });
            console.log('Updated existing Google user:', { id: dbUser.id, email: dbUser.email });
          }

          // Now ensure the Account record exists (links Google provider to user)
          const existingAccount = await prisma.account.findUnique({
            where: {
              provider_providerAccountId: {
                provider: 'google',
                providerAccountId: account.providerAccountId
              }
            }
          });

          if (!existingAccount) {
            await prisma.account.create({
              data: {
                userId: dbUser.id,
                type: account.type || 'oauth',
                provider: account.provider,
                providerAccountId: account.providerAccountId,
                refresh_token: account.refresh_token || undefined,
                access_token: account.access_token || undefined,
                expires_at: typeof account.expires_at === 'number' ? account.expires_at : undefined,
                token_type: account.token_type || undefined,
                scope: account.scope || undefined,
                id_token: account.id_token || undefined,
              }
            });
            console.log('Created Google Account record:', { userId: dbUser.id, provider: 'google' });
          }

          // Store the user ID in the callback so JWT callback can use it
          user.id = dbUser.id;
        } catch (error) {
          console.error('Error creating/updating Google user or account:', error);
          // Continue anyway - user might have been created by another request
        }
      }
      return true;
    },
    async redirect({ url, baseUrl }) {
      // If the url is a string starting with "/" it's a relative path
      if (url.startsWith("/")) {
        return `${baseUrl}/dashboard`;
      }
      // Allow callback urls that start with the base url
      else if (new URL(url).origin === baseUrl) {
        return `${baseUrl}/dashboard`;
      }
      return baseUrl + "/dashboard";
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
    async jwt({ token, user, account, profile }) {
      // Priority 1: Use user.id if available (from Credentials provider or initial signin)
      if (user?.id) {
        token.sub = user.id;
        return token;
      }
      
      // If token already has sub (from previous jwt calls), keep it
      if (token.sub && token.sub.length > 0) {
        return token;
      }
      
      // Priority 2: For OAuth providers (Google), get user ID from email in database
      if ((account?.provider === 'google' || profile?.email) && !token.sub) {
        const emailToLookup = profile?.email || token.email;
        if (emailToLookup) {
          try {
            const dbUser = await prisma.user.findUnique({
              where: { email: emailToLookup }
            });
            if (dbUser) {
              token.sub = dbUser.id;
              console.log('JWT: Set token.sub from database user ID:', { dbUser_id: dbUser.id, email: emailToLookup });
            } else {
              console.warn(`Google user not found in database for email: ${emailToLookup}`);
            }
          } catch (error) {
            console.error('Error getting user ID from email in JWT:', error);
          }
        }
      }
      
      return token;
    }
  },
});
