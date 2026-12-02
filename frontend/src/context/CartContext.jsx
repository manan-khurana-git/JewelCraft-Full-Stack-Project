
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext();

const getSavedCart = (userId) => {
  if (!userId) return [];

  try {
    const savedCart = localStorage.getItem(
      `jewelcraft-cart-${userId}`
    );

    if (!savedCart) return [];

    const parsedCart = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart)) return [];

    return parsedCart
      .filter((item) => {
        const stock = Number(item.stock) || 0;
        return item.id && stock > 0;
      })
      .map((item) => ({
        ...item,
        quantity: Math.min(
          Math.max(1, Number(item.quantity) || 1),
          Number(item.stock)
        ),
      }));
  } catch (error) {
    console.error("Unable to load saved cart:", error);
    return [];
  }
};

export function CartProvider({ children }) {
  const { user, isAuthenticated } = useAuth();

  const userId = isAuthenticated
    ? String(user?.id || user?._id || "")
    : "";

  const storageKey = userId
    ? `jewelcraft-cart-${userId}`
    : null;

  const [cartState, setCartState] = useState({
    ownerId: "",
    items: [],
  });

  // Load the correct customer's cart after login.
  useEffect(() => {
    if (!userId) {
      setCartState({
        ownerId: "",
        items: [],
      });

      return;
    }

    setCartState({
      ownerId: userId,
      items: getSavedCart(userId),
    });
  }, [userId]);

  // Save only the active customer's cart.
  // Never overwrite saved data during logout or account switching.
  useEffect(() => {
    if (
      !userId ||
      !storageKey ||
      cartState.ownerId !== userId
    ) {
      return;
    }

    localStorage.setItem(
      storageKey,
      JSON.stringify(cartState.items)
    );
  }, [cartState, userId, storageKey]);

  // Only expose the cart belonging to the logged-in customer.
  const cartItems =
    userId && cartState.ownerId === userId
      ? cartState.items
      : [];

  // Add product or increase its quantity.
  const addToCart = (product) => {
    if (!userId || cartState.ownerId !== userId) return;

    const productId = product.id || product._id;
    const stock = Number(product.stock) || 0;

    if (!productId || stock <= 0) return;

    setCartState((previousState) => {
      const previousItems =
        previousState.ownerId === userId
          ? previousState.items
          : [];

      const existingProduct = previousItems.find(
        (item) => String(item.id) === String(productId)
      );

      if (existingProduct) {
        if (existingProduct.quantity >= stock) {
          return previousState;
        }

        return {
          ownerId: userId,
          items: previousItems.map((item) =>
            String(item.id) === String(productId)
              ? {
                  ...item,
                  quantity: item.quantity + 1,
                }
              : item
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
            quantity: 1,
          },
        ],
      };
    });
  };

  // Update quantity within available stock.
  const updateQuantity = (productId, quantity) => {
    if (!userId || cartState.ownerId !== userId) return;

    setCartState((previousState) => {
      if (previousState.ownerId !== userId) {
        return previousState;
      }

      return {
        ownerId: userId,
        items: previousState.items
          .map((item) => {
            if (String(item.id) !== String(productId)) {
              return item;
            }

            const stock = Number(item.stock) || 0;

            const newQuantity = Math.min(
              Math.max(1, Number(quantity) || 1),
              stock
            );

            return {
              ...item,
              quantity: newQuantity,
            };
          })
          .filter((item) => Number(item.stock) > 0),
      };
    });
  };

  // Remove a product.
  const removeFromCart = (productId) => {
    if (!userId || cartState.ownerId !== userId) return;

    setCartState((previousState) => {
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

  // Clear the logged-in customer's cart.
  const clearCart = () => {
    if (!userId || cartState.ownerId !== userId) return;

    setCartState({
      ownerId: userId,
      items: [],
    });
  };

  // Total quantity of all products.
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Total cart price in INR.
  const cartSubtotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartSubtotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider."
    );
  }

  return context;
}
