import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs"

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
        name: {},
      },
      async authorize({ email, password, name }) {
        if (!email || !password) return null

        const existingUser = await db.query.users.findFirst({
          where: eq(users.email, email as string),
        })

        // Login
        if (!name && existingUser && existingUser.password) {
          const isValid = await bcrypt.compare(password as string, existingUser.password)
          if (!isValid) return null

          return {
            id: existingUser.id,
            email: existingUser.email,
            name: existingUser.name,
            image: existingUser.image || undefined,
          }
        }

        // Register
        if (name && !existingUser) {
          const hashedPassword = await bcrypt.hash(password as string, 10)
          const userId = `user_${Date.now()}`
          const now = new Date().toISOString()

          await db.insert(users).values({
            id: userId,
            name: name as string,
            email: email as string,
            password: hashedPassword,
            createdAt: now,
            updatedAt: now,
          })

          return {
            id: userId,
            email: email as string,
            name: name as string,
          }
        }

        return null
      },
    }),
  ],
  pages: {
    signIn: "/",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.email = user.email
        token.name = user.name
        // Fetch user role
        const userData = await db.query.users.findFirst({
          where: eq(users.email, user.email as string),
        })
        if (userData) {
          token.role = userData.role
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.email = token.email as string
        session.user.name = token.name as string
        session.user.role = token.role as string
      }
      return session
    },
  },
  secret: process.env.NEXTAUTH_SECRET || "memorea-secret-key-2026",
  trustHost: true,
})
