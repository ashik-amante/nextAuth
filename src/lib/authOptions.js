import { collections, dbConnect } from "@/lib/dbConnect";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";


export const authOptions = {
  // Configure one or more authentication providers
  providers: [
    CredentialsProvider({
      // The name to display on the sign in form (e.g. "Sign in with...")
      name: "Email & Password",

      credentials: {
        email: { label: "Email", type: "email", placeholder: "Enter email" },
        password: { label: "Password", type: "password" },

      },

      async authorize(credentials, req) {
        const { email, password } = credentials;
        const user = await dbConnect('users').findOne({ email });
        if (!user) return null;
        const ispassOk = await bcrypt.compare(password, user.password);
        if (!ispassOk) return null;
        return user
      }
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET
    })
    // ...add more providers here
  ],
  callbacks: {
    async signIn({ user, account, profile, email, credentials }) {
      try {
        const payload = {
          ...user,
          provider: account.provider,
          providerAccountId: account.providerAccountId,
          role: 'user',
          createdAt: new Date().toISOString()
        }
        if (!user?.email) {
          return false
        }
        const isExist = await dbConnect(collections.USERS).findOne({ email: user?.email });
        if (!isExist) {
          const result = await dbConnect('users').insertOne(payload);
        }
        return true
      }
      catch (err) {
        return false
      }
    },
    // async redirect({ url, baseUrl }) {
    //   return baseUrl
    // },
    async session({ session, user, token }) {
      if (token) {
        session.role = token.role
      }

      return session
    },
    async jwt({ token, user, account, profile, isNewUser }) {
      if (user) {
        token.email = user.email
        token.role = user.role
      }
      return token
    }
  }
}
