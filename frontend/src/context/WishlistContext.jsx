
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "./AuthContext.jsx";

const WishlistContext = createContext();

const getSavedWishlist = (userId) => {
  if (!userId) return [];

  try {
    const savedWishlist = localStorage.getItem(
      `jewelcraft-wishlist-${userId}`
    );

    if (!savedWishlist) return [];

    const parsedWishlist = JSON.parse(savedWishlist);

    if (!Array.isArray(parsedWishlist)) return [];

    return parsedWishlist
      .filter((item) => item && (item.id || item._id))
      .map((item) => ({
        ...item,
        id: item.id || item._id,
      }));
  } catch (error) {
    console.error("Unable to load saved wishlist:", error);
    return [];
  }
};

export function WishlistProvider({ children }) {
  const { user, isAuthenticated } = useAuth();

  const userId = isAuthenticated
    ? String(user?.id || user?._id || "")
    : "";

  const storageKey = userId
    ? `jewelcraft-wishlist-${userId}`
    : null;

  const [wishlistState, setWishlistState] = useState({
    ownerId: "",
    items: [],
  });

  // Load the correct customer's wishlist after login.
  useEffect(() => {
    if (!userId) {
      setWishlistState({
        ownerId: "",
        items: [],
      });

      return;
    }

    setWishlistState({
      ownerId: userId,
      items: getSavedWishlist(userId),
    });
  }, [userId]);

  // Save only the active customer's wishlist.
  useEffect(() => {
    if (
      !userId ||
      !storageKey ||
      wishlistState.ownerId !== userId
    ) {
      return;
    }

    localStorage.setItem(
      storageKey,
      JSON.stringify(wishlistState.items)
    );
  }, [wishlistState, userId, storageKey]);

  // Only expose the logged-in customer's wishlist.
  const wishlistItems =
    userId && wishlistState.ownerId === userId
      ? wishlistState.items
      : [];

  // Add or remove a product from wishlist.
  const toggleWishlist = (product) => {
    if (!userId || wishlistState.ownerId !== userId) return;

    const productId = product.id || product._id;

    if (!productId) {
      console.error("Product ID is missing.");
      return;
    }

    setWishlistState((previousState) => {
      const previousItems =
        previousState.ownerId === userId
          ? previousState.items
          : [];

      const alreadyExists = previousItems.some(
        (item) => String(item.id) === String(productId)
      );

      if (alreadyExists) {
        return {
          ownerId: userId,
          items: previousItems.filter(
            (item) => String(item.id) !== String(productId)
          ),
        };
      }

      return {
        ownerId: userId,
        items: [
          ...previousItems,
          {
            ...product,
            id: productId,
          },
        ],
      };
    });
  };

  // Check whether a product is in wishlist.
  const isInWishlist = (productId) => {
    return wishlistItems.some(
      (item) => String(item.id) === String(productId)
    );
  };

  // Remove a product.
  const removeFromWishlist = (productId) => {
    if (!userId || wishlistState.ownerId !== userId) return;

    setWishlistState((previousState) => {
      if (previousState.ownerId !== userId) {
        return previousState;
      }

      return {
        ownerId: userId,
        items: previousState.items.filter(
          (item) => String(item.id) !== String(productId)
        ),
      };
    });
  };

  // Clear the logged-in customer's wishlist.
  const clearWishlist = () => {
    if (!userId || wishlistState.ownerId !== userId) return;

    setWishlistState({
      ownerId: userId,
      items: [],
    });
  };

  const wishlistCount = wishlistItems.length;

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount,
        toggleWishlist,
        isInWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider."
    );
  }

  return context;
}
