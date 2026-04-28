import { action } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import bcrypt from "bcryptjs";

type LoginResult = 
  | { success: true; user: { _id: string; nom?: string; email?: string; role?: string } }
  | { success: false; error: string };

export const verifyLegacyLogin = action({
  args: {
    email: v.string(),
    password: v.string(),
  },
  returns: v.union(
    v.object({
      success: v.literal(true),
      user: v.object({
        _id: v.string(),
        nom: v.optional(v.string()),
        email: v.optional(v.string()),
        role: v.optional(v.string()),
      }),
    }),
    v.object({
      success: v.literal(false),
      error: v.string(),
    })
  ),
  handler: async (ctx, args): Promise<LoginResult> => {
    try {
      // 1. Find user by email
      const user: any = await ctx.runQuery(internal.users_legacy.getUserByEmail, {
        email: args.email,
      });

      if (!user) {
        return { success: false, error: "Identifiants incorrects." };
      }

      if (!user.password) {
        return { success: false, error: "Ce compte ne possède pas de mot de passe." };
      }

      // 2. Verify password
      let hashedPassword = user.password;
      if (hashedPassword.startsWith('$2y$')) {
        hashedPassword = '$2a$' + hashedPassword.substring(4);
      }

      const isValid = await bcrypt.compare(args.password, hashedPassword);

      if (!isValid) {
        return { success: false, error: "Identifiants incorrects." };
      }

      return {
        success: true,
        user: {
          _id: user._id,
          nom: user.nom,
          email: user.email,
          role: user.role,
        },
      };
    } catch (err: any) {
      console.error("Login action error:", err);
      return { success: false, error: "Erreur technique: " + err.message };
    }
  },
});
