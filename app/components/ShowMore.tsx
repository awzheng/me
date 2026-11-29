"use client";

import { useState } from "react";

// Toggles the Chronicle entries hidden by CSS (see .chronicle:not([data-expanded]) in globals.css).
// All entries are server-rendered, so they stay in the HTML for search engines; hidden ones load nothing.
export default function ShowMore() {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      className="show-more"
      aria-expanded={open}
      onClick={() => {
        document.querySelector(".chronicle")?.toggleAttribute("data-expanded", !open);
        setOpen(!open);
      }}
    >
      {open ? "Show less" : "Show more"}
    </button>
  );
}
