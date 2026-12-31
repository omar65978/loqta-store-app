"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import type { CartLine } from "@/lib/types";

export function AddToCart({ line }: { line: Omit<CartLine, "quantity"> }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
      <button
        className="btn"
        onClick={() => {
          add(line);
          setAdded(true);
        }}
      >
        {added ? "اتضاف للسلة ✓" : "ضيف للسلة"}
      </button>
      {added ? (
        <Link className="btn btn-tag" href="/cart">
          روح للسلة
        </Link>
      ) : null}
    </div>
  );
}
