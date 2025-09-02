"use client";

import React, { useState, useEffect, useRef } from "react";
import { getBlockTitle } from "notion-utils";
import { ExtendedRecordMap } from "notion-types";
import { cs } from "react-notion-x";
import { ArrowRight } from "lucide-react";

/**
 * A custom Table of Contents component for react-notion-x.
 * This component dynamically generates links from H2 and H3 headings
 * and highlights the active link based on scroll position using IntersectionObserver.
 * @param className - Optional CSS classes to apply to the main container.
 * @param recordMap - The Notion record map data passed from the parent component.
 */
export default function TOC({
  className = "",
  recordMap,
}: {
  className?: string;
  recordMap: ExtendedRecordMap;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState<string | null>(null);
  const headingsRef = useRef<HTMLElement[]>([]);

  // Function to toggle the sidebar's open state
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  // 1. Process Notion blocks to find all H2 and H3 headings
  // This extracts the necessary information from the recordMap.
  const getHeadings = () => {
    const blocks = Object.values(recordMap.block);
    const headings = [];

    for (const block of blocks) {
      const blockValue = block?.value;
      if (!blockValue) continue;

      // We only care about header blocks (h1, h2, h3)
      if (
        blockValue.type === "header" ||
        blockValue.type === "sub_header" ||
        blockValue.type === "sub_sub_header"
      ) {
        const title = getBlockTitle(blockValue, recordMap);
        if (title) {
          headings.push({
            id: blockValue.id,
            text: title,
            level: blockValue.type,
          });
        }
      }
    }
    return headings;
  };

  const allHeadings = getHeadings();

  // 2. Set up the IntersectionObserver to track the active heading
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "0px 0px -75% 0px", // Highlight when the heading is in the top 25% of the viewport
      threshold: 0.1,
    };

    const observer = new IntersectionObserver((entries) => {
      let currentActiveId: string | null = null;
      for (const entry of entries) {
        // If the element is intersecting and in the viewport, update the active ID
        // We prioritize the one that is highest on the page.
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("data-id");
          if (id) {
            currentActiveId = id;
            break; // We found the top-most intersecting heading, no need to check further
          }
        }
      }
      setActiveHeadingId(currentActiveId);
    }, observerOptions);

    // Get the DOM elements after the Notion blocks have been rendered
    const observedElements = allHeadings
      .map((heading) =>
        document.querySelector(`[data-id="${heading.id.split("-").join("")}"]`)
      )
      .filter((el) => el) as HTMLElement[];

    headingsRef.current = observedElements;

    headingsRef.current.forEach((el) => observer.observe(el));

    // Cleanup the observer when the component unmounts
    return () => {
      headingsRef.current.forEach((el) => observer.unobserve(el));
    };
  }, [recordMap, allHeadings]);

  // 3. Handle smooth scrolling when a TOC link is clicked
  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    e.preventDefault();
    const targetElement = document.querySelector(
      `[data-id="${id.split("-").join("")}"]`
    );
    if (targetElement) {
      window.scrollTo({
        top: targetElement.getBoundingClientRect().top + window.scrollY - 80, // Offset for sticky header
        behavior: "smooth",
      });
    }
  };

  if (allHeadings.length === 0) {
    return null;
  }

  return (
    <>
      {/* Tombol trigger untuk memunculkan/menyembunyikan sidebar */}
      <button
        onClick={toggleSidebar}
        className={cs(
          "fixed right-4 z-50 h-10 w-10 flex items-center justify-center rounded-full shadow-lg transition-all duration-300",
          "bg-white text-gray-800 dark:bg-gray-800 dark:text-gray-200",
          "hover:bg-gray-100 dark:hover:bg-gray-700",
          isOpen ? "top-4" : "top-4"
        )}
        aria-label="Toggle Table of Contents"
      >
        <ArrowRight className="h-6 w-6" />
      </button>

      {/* Sidebar mengambang */}
      <div
        className={cs(
          "fixed inset-y-0 right-0 z-40 w-80 max-w-full transform transition-transform duration-300",
          "bg-white shadow-xl dark:bg-gray-900",
          isOpen ? "translate-x-0" : "translate-x-full",
          className
        )}
      >
        <div className="p-8">
          <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
            Daftar Isi
          </h3>
          <nav className="max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
            {allHeadings.map((heading) => (
              <a
                key={heading.id}
                href={`#${heading.id.split("-").join("")}`}
                onClick={(e) => handleLinkClick(e, heading.id)}
                className={cs(
                  "block py-1.5 px-3 rounded-md transition-all duration-200",
                  "hover:bg-gray-200 dark:hover:bg-gray-700",
                  "text-gray-600 dark:text-gray-400",
                  activeHeadingId === heading.id &&
                    "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-semibold"
                )}
                style={{
                  paddingLeft:
                    heading.level === "sub_header"
                      ? "1.5rem"
                      : heading.level === "sub_sub_header"
                      ? "2.5rem"
                      : "0.75rem",
                }}
              >
                {heading.text}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}
