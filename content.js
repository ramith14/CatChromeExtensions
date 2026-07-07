const CAT_API = "https://api.thecatapi.com/v1/images/search";
const MAX_BATCH_SIZE = 25;
const REPLACED_ATTR = "data-cat-replaced";

const catUrlQueue = [];
let fetchPromise = null;

function getSearchRoot(root) {
  if (root instanceof Document) {
    return root.documentElement;
  }

  return root;
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

async function refillCatUrlQueue(count) {
  const limit = Math.min(Math.max(count, 1), MAX_BATCH_SIZE);

  if (!fetchPromise) {
    fetchPromise = fetch(`${CAT_API}?limit=${limit}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Cat API request failed (${response.status})`);
        }
        return response.json();
      })
      .then((images) => {
        const urls = images
          .map((image) => image.url)
          .filter(Boolean);
        shuffle(urls);
        catUrlQueue.push(...urls);
      })
      .catch((error) => {
        console.error("[Cat Image Replacer]", error);
        for (let i = 0; i < limit; i += 1) {
          catUrlQueue.push(
            `https://cataas.com/cat?${Date.now()}-${Math.random()}`
          );
        }
      })
      .finally(() => {
        fetchPromise = null;
      });
  }

  await fetchPromise;
}

async function nextCatUrl() {
  if (catUrlQueue.length === 0) {
    await refillCatUrlQueue(MAX_BATCH_SIZE);
  }

  if (catUrlQueue.length === 0) {
    return null;
  }

  return catUrlQueue.pop();
}

function markReplaced(element) {
  element.setAttribute(REPLACED_ATTR, "true");
}

function isReplaced(element) {
  return element.hasAttribute(REPLACED_ATTR);
}

async function replaceImage(img) {
  if (!(img instanceof HTMLImageElement) || isReplaced(img)) {
    return;
  }

  const catUrl =
    (await nextCatUrl()) ||
    `https://cataas.com/cat?${Date.now()}-${Math.random()}`;

  img.removeAttribute("srcset");
  img.removeAttribute("sizes");
  img.src = catUrl;
  markReplaced(img);
}

function collectImages(root) {
  const images = [];
  const searchRoot = getSearchRoot(root);

  if (searchRoot instanceof HTMLImageElement && !isReplaced(searchRoot)) {
    images.push(searchRoot);
  }

  if (searchRoot instanceof Element) {
    searchRoot
      .querySelectorAll(`img:not([${REPLACED_ATTR}])`)
      .forEach((img) => {
        images.push(img);
      });
  }

  return images;
}

async function replaceImagesIn(root) {
  const images = collectImages(root);
  if (images.length === 0) {
    return;
  }

  if (catUrlQueue.length < images.length) {
    await refillCatUrlQueue(images.length);
  }

  await Promise.all(images.map((img) => replaceImage(img)));
}

function observeNewImages() {
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) {
          continue;
        }

        void replaceImagesIn(node);
      }
    }
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}

void replaceImagesIn(document.documentElement);
observeNewImages();
