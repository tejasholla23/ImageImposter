console.log("🔥 ImageImposter content.js loaded");

(function main() {
  const PRANK_IMAGE_URL = chrome.runtime.getURL("prank.png");
  let triggered = false;

  /**
   * Replaces an image element if it meets the size criteria.
   */
  function replaceImage(img) {
    if (!img || img.tagName !== 'IMG') return;

    // Skip if already replaced
    if (img.dataset.replaced === "true") return;

    // Filter: Only target images larger than 100x100 to avoid icons/logos
    const width = img.offsetWidth || img.naturalWidth || 0;
    const height = img.offsetHeight || img.naturalHeight || 0;

    if (width <= 100 || height <= 100) return;

    // Replace source and srcset
    img.src = PRANK_IMAGE_URL;
    img.srcset = PRANK_IMAGE_URL;

    // Apply styles to ensure the prank image fits perfectly
    img.style.objectFit = "cover";
    img.style.width = "100%";
    img.style.height = "100%";

    // Mark as replaced
    img.dataset.replaced = "true";
  }

  /**
   * Global Delay Mechanism:
   * Waits 4 seconds, then triggers the replacement of all current images on the page.
   */
  setTimeout(() => {
    console.log("⚡ ImageImposter: Timer triggered! Replacing all images.");
    triggered = true;

    // Select all images currently on the page and replace them
    const images = document.querySelectorAll("img");
    images.forEach(img => {
      replaceImage(img);
    });
  }, 3000);

  /**
   * MutationObserver:
   * Handles dynamic images (infinite scroll).
   * - If not triggered yet: Wait (do nothing).
   * - If triggered: Replace new images immediately.
   */
  const observer = new MutationObserver((mutations) => {
    if (!triggered) return;

    for (const mutation of mutations) {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          if (node.tagName === 'IMG') {
            replaceImage(node);
          } else {
            // Check for images inside added containers
            const nestedImgs = node.querySelectorAll("img");
            nestedImgs.forEach(replaceImage);
          }
        }
      });
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
})();
