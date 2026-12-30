"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/components/form";
import { api, ApiError } from "@/lib/api";
import { endSession, saveSession, startSession, userApi } from "@/lib/auth";
import { MAX_LINES, MAX_QUANTITY } from "@/lib/cart";
import { getCart, readCart, writeCart } from "@/lib/cart-cookie";
import { mobile, UserError } from "@/lib/money";
import type { Order } from "@/lib/orders";

/** Turns expected failures into a message. Others, and redirects, go on. */
async function run(work: () => Promise<unknown>): Promise<FormState> {
  try {
    await work();
  } catch (error) {
    if (error instanceof UserError) return { error: error.message };
    throw error;
  }
  return {};
}

function text(data: FormData, name: string, label: string) {
  const value = String(data.get(name) ?? "").trim();
  if (!value) throw new UserError(`${label} is required.`);
  return value;
}

/** Customers log in with their mobile number, or with their email if they gave one. */
function usernameOf(data: FormData) {
  const value = text(data, "username", "Your mobile number or email");
  return value.includes("@") ? value : mobile(value);
}

const addressBody = (data: FormData) => ({
  address: text(data, "address", "The address"),
  city: text(data, "city", "The city"),
  postal_code: String(data.get("postalCode") ?? "").trim(),
  label: String(data.get("label") ?? "").trim(),
});

/** Only addresses of our own, so a link can't send someone to another site after logging in. */
const afterLogin = (data: FormData) => (data.get("next") === "checkout" ? "/checkout" : "/orders");
const passwordPage = (data: FormData, username: string) =>
  `/set-password?${new URLSearchParams({ username, ...(data.get("next") === "checkout" && { next: "checkout" }) })}`;

export const addToCart = async (product: string, variant: string, quantity: number) =>
  run(async () => {
    const lines = await readCart();
    const line = lines.find((other) => other.variant === variant);
    if (!line && lines.length >= MAX_LINES) throw new UserError("Your cart is full. Order what is in it first.");
    if (line) line.quantity = Math.min(line.quantity + quantity, MAX_QUANTITY);
    else lines.push({ product, variant, quantity });
    await writeCart(lines);
  });

/** For the cart panel, which loads it only when it opens. */
export const viewCart = async () => getCart();

/** 0 removes it. */
export async function setCartQuantity(variant: string, quantity: number) {
  const lines = await readCart();
  await writeCart(
    lines.flatMap((line) => (line.variant !== variant ? [line] : quantity > 0 ? [{ ...line, quantity }] : [])),
  );
}

export async function placeOrder(_: FormState, data: FormData) {
  let id = "";
  const result = await run(async () => {
    const lines = await readCart();
    if (!lines.length) throw new UserError("Your cart is empty.");
    const addressId = String(data.get("addressId") ?? "");
    const order = await userApi<Pick<Order, "id">>("orders/", {
      next: "checkout",
      body: {
        customer_name: text(data, "name", "Your name"),
        phone: mobile(text(data, "phone", "Your mobile number")),
        ...(addressId ? { address_id: addressId } : { new_address: addressBody(data) }),
        // What they saw. The backend refuses when that is no longer right.
        total: text(data, "total", "The total"),
        items: lines.map(({ variant, quantity }) => ({ variant, quantity })),
      },
    });
    id = order.id;
    await writeCart([]);
  });
  if (id) redirect(`/orders/${id}?placed=1`);
  refresh(); // shows the new prices and stock
  return result;
}

/** Asks to send goods back. The staff answer it, and pay the refund. */
export async function askReturn(orderId: string, _: FormState, data: FormData) {
  const result = await run(async () => {
    const items = data
      .getAll("itemId")
      .map((id) => ({ order_item: String(id), quantity: Number(data.get(`quantity-${id}`) || 0) }))
      .filter((item) => item.quantity !== 0);
    if (!items.length) throw new UserError("Fill in how many you want to return.");
    await userApi(`orders/${encodeURIComponent(orderId)}/returns/`, {
      body: {
        reason: text(data, "reason", "The reason"),
        note: String(data.get("note") ?? "").trim(),
        refund_method: text(data, "refundMethod", "How we pay you back"),
        refund_number: mobile(text(data, "refundNumber", "The number for the refund")),
        items,
      },
    });
  });
  return result.error ? result : redirect(`/orders/${encodeURIComponent(orderId)}`);
}

export async function login(_: FormState, data: FormData) {
  const result = await run(async () => {
    const username = usernameOf(data);
    const password = String(data.get("password") ?? "");
    if (!password) throw new UserError("Your password is required.");
    await startSession(username, password).catch((error) => {
      // 400 is an account the staff made: it has no password yet, and a code is on its way.
      if (error instanceof ApiError && error.status === 400) redirect(passwordPage(data, username));
      if (error instanceof ApiError && error.status === 401)
        throw new UserError("This login and password don't belong together.");
      throw error;
    });
  });
  return result.error ? result : redirect(afterLogin(data));
}

export async function register(_: FormState, data: FormData) {
  let username = "";
  const result = await run(async () => {
    const full_name = text(data, "name", "Your name");
    const phone_number = mobile(text(data, "phone", "Your mobile number"));
    const email = String(data.get("email") ?? "").trim();
    await api("auth/create-user/", { body: { email, full_name, phone_number } });
    username = phone_number;
  });
  return result.error ? result : redirect(passwordPage(data, username));
}

export async function forgotPassword(_: FormState, data: FormData) {
  let username = "";
  const result = await run(async () => {
    const given = usernameOf(data);
    await api("auth/forgot-password/", { body: { username: given } });
    username = given;
  });
  return result.error ? result : redirect(passwordPage(data, username));
}

export async function setPassword(_: FormState, data: FormData) {
  const result = await run(async () => {
    const username = usernameOf(data);
    const otp = text(data, "otp", "The code");
    const password = String(data.get("password") ?? "");
    if (!password) throw new UserError("A new password is required.");
    await api("auth/set-password/", { body: { username, otp, password } });
    await startSession(username, password);
  });
  return result.error ? result : redirect(afterLogin(data));
}

export async function saveProfile(_: FormState, data: FormData) {
  const result = await run(async () => {
    const full_name = text(data, "name", "Your name");
    const phone_number = mobile(text(data, "phone", "Your mobile number"));
    const current_password = String(data.get("currentPassword") ?? "");
    await userApi("profile/", {
      method: "PATCH",
      body: { full_name, phone_number, ...(current_password && { current_password }) },
    });
  });
  refresh();
  return { ...result, saved: !result.error };
}

/** Without a picture it removes the saved one. */
export async function changePhoto(data: FormData) {
  const result = await run(async () => {
    const photo = data.get("picture");
    const body = new FormData();
    // A name nobody can guess, and never one that a browser still has another photo for.
    if (photo instanceof Blob) body.set("picture", photo, `${crypto.randomUUID()}.jpg`);
    else body.set("picture", "");
    await userApi("profile/", { method: "PATCH", body });
  });
  refresh();
  return result;
}

export async function changePassword(_: FormState, data: FormData) {
  const result = await run(async () => {
    const [current_password, password] = ["current", "password"].map((name) => String(data.get(name) ?? ""));
    if (!current_password || !password) throw new UserError("Fill in both passwords.");
    // The old login stops working, so this device gets a new one.
    await saveSession(await userApi("auth/change-password/", { body: { current_password, password } }));
  });
  return { ...result, saved: !result.error };
}

export async function saveAddress(id: string | null, _: FormState, data: FormData) {
  const result = await run(async () => {
    const body = {
      ...addressBody(data),
      // Left out when not ticked: only another address can take these away.
      ...(data.has("isShipping") && { is_shipping: true }),
      ...(data.has("isBilling") && { is_billing: true }),
    };
    if (id) await userApi(`addresses/${encodeURIComponent(id)}/`, { method: "PATCH", body });
    else await userApi("addresses/", { body });
  });
  return result.error ? result : redirect("/account");
}

export async function deleteAddress(id: string) {
  await userApi(`addresses/${encodeURIComponent(id)}/`, { method: "DELETE" });
  redirect("/account");
}

export async function logout() {
  await endSession();
  redirect("/");
}
