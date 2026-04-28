/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as auth_legacy from "../auth_legacy.js";
import type * as debug from "../debug.js";
import type * as fix from "../fix.js";
import type * as http from "../http.js";
import type * as importer from "../importer.js";
import type * as interviews from "../interviews.js";
import type * as radio from "../radio.js";
import type * as users_legacy from "../users_legacy.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  auth_legacy: typeof auth_legacy;
  debug: typeof debug;
  fix: typeof fix;
  http: typeof http;
  importer: typeof importer;
  interviews: typeof interviews;
  radio: typeof radio;
  users_legacy: typeof users_legacy;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
