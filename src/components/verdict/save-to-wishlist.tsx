"use client";

import { useState, useEffect } from "react";
import { Heart, Bookmark, Check } from "lucide-react";
import type { GiftResponse } from "@/lib/validations/gift-response";
import { motion, AnimatePresence } from "framer-motion";

interface WishlistItem {
  id: string;
  recipientName: string;
  giftTitle: string;
  giftId: string;
  price: string;
  savedAt: string;
}

export function SaveToWishlist({
  recipientName,
  response,
}: {
  recipientName: string;
  response: GiftResponse;
}) {
  const [saved, setSaved] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    // Check if already saved
    const wishlist = getWishlist();
    const exists = wishlist.some(
      (item) =>
        item.giftId === response.verdict.giftId &&
        item.recipientName === recipientName
    );
    setSaved(exists);
    setWishlistCount(wishlist.length);
  }, [recipientName, response.verdict.giftId]);

  const getWishlist = (): WishlistItem[] => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("elfcourt-wishlist");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  };

  const saveToWishlist = () => {
    if (typeof window === "undefined") return;

    const winner = response.gifts.find((g) => g.id === response.verdict.giftId);
    if (!winner) return;

    const wishlist = getWishlist();
    const item: WishlistItem = {
      id: `${recipientName}-${winner.id}-${Date.now()}`,
      recipientName,
      giftTitle: winner.title,
      giftId: winner.id,
      price: `${winner.priceEstimate.currency} ${winner.priceEstimate.amount}`,
      savedAt: new Date().toISOString(),
    };

    wishlist.push(item);
    localStorage.setItem("elfcourt-wishlist", JSON.stringify(wishlist));
    setSaved(true);
    setWishlistCount(wishlist.length);
  };

  const removeFromWishlist = () => {
    if (typeof window === "undefined") return;

    let wishlist = getWishlist();
    wishlist = wishlist.filter(
      (item) =>
        !(
          item.giftId === response.verdict.giftId &&
          item.recipientName === recipientName
        )
    );
    localStorage.setItem("elfcourt-wishlist", JSON.stringify(wishlist));
    setSaved(false);
    setWishlistCount(wishlist.length);
  };

  return (
    <div className="flex items-center gap-3">
      <motion.button
        type="button"
        onClick={saved ? removeFromWishlist : saveToWishlist}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
          saved
            ? "bg-gold-500/20 text-gold-400 ring-1 ring-gold-400/40"
            : "bg-white/10 text-white hover:bg-white/20 ring-1 ring-white/20"
        }`}
      >
        <AnimatePresence mode="wait">
          {saved ? (
            <motion.div
              key="saved"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
            >
              <Check className="size-4" aria-hidden="true" />
            </motion.div>
          ) : (
            <motion.div
              key="save"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            >
              <Heart className="size-4" aria-hidden="true" />
            </motion.div>
          )}
        </AnimatePresence>
        <span>{saved ? "Saved to Wishlist" : "Save to Wishlist"}</span>
      </motion.button>

      {wishlistCount > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white/70"
        >
          <Bookmark className="size-3" aria-hidden="true" />
          <span>{wishlistCount} saved</span>
        </motion.div>
      )}
    </div>
  );
}
