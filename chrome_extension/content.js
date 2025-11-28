// Content script for Deepfake Detector extension

function extractImageFromModal() {

  // Check for Instagram-style modals (postDetail)
  const postDetailModal = document.getElementById('postDetail');
  if (postDetailModal && postDetailModal.classList.contains('show')) {
    // Select the main post image inside the modal's main content area, not the profile image
    const mainImg = postDetailModal.querySelector(".d-flex.justify-content-center img[data-media='image']");
    if (mainImg) {
      return mainImg.src;
    }
  }

  // Check for Twitter-style modals (tweetDetail)
  const tweetDetailModal = document.getElementById('tweetDetail');
  if (tweetDetailModal && tweetDetailModal.classList.contains('show')) {
    const img = tweetDetailModal.querySelector('img');
    if (img) {
      return img.src;
    }
  }

  // Additional checks for other modal structures if needed
  // For example, if there are other modal classes or IDs

  return null;
}

function extractVideoFromModal() {
  // Check for Instagram-style modals (postDetail)
  const postDetailModal = document.getElementById('postDetail');
  if (postDetailModal && postDetailModal.classList.contains('show')) {
    // Select the main post video
    const mainVideo = postDetailModal.querySelector("video[data-media='video']");
    if (mainVideo) {
      return mainVideo.src;
    }
  }

  // Check for Twitter-style modals (tweetDetail)
  const tweetDetailModal = document.getElementById('tweetDetail');
  if (tweetDetailModal && tweetDetailModal.classList.contains('show')) {
    const video = tweetDetailModal.querySelector('video');
    if (video) {
      return video.src;
    }
  }

  // Additional checks for other modal structures if needed

  return null;
}

function extractTextFromModal() {
  // Check for Instagram-style modals (postDetail)
  const postDetailModal = document.getElementById('postDetail');
  if (postDetailModal && postDetailModal.classList.contains('show')) {
    // Get the caption text from the post
    const captionElement = postDetailModal.querySelector('p');
    if (captionElement) {
      return captionElement.textContent.trim();
    }
  }

  // Check for Twitter-style modals (tweetDetail)
  const tweetDetailModal = document.getElementById('tweetDetail');
  if (tweetDetailModal && tweetDetailModal.classList.contains('show')) {
    const textElement = tweetDetailModal.querySelector('p');
    if (textElement) {
      return textElement.textContent.trim();
    }
  }

  return null;
}

function getImageAsBlob(imageSrc) {
  return new Promise((resolve, reject) => {
    fetch(imageSrc)
      .then(response => response.blob())
      .then(blob => resolve(blob))
      .catch(error => reject(error));
  });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Content script received message:', request);
  if (request.action === 'setAnalyzing') {
    window.__analyzing = request.value;
    sendResponse({ status: 'ok' });
    return;
  }
  if (request.action === 'extractImage') {
    const imageSrc = extractImageFromModal();
    if (imageSrc) {
      getImageAsBlob(imageSrc)
        .then(blob => {
          const reader = new FileReader();
          reader.onload = () => {
            sendResponse({ imageSrc: reader.result });
          };
          reader.readAsDataURL(blob);
        })
        .catch(error => {
          console.error('Error fetching image:', error);
          sendResponse({ imageSrc: null });
        });
      return true; // Keep the message channel open for async response
    } else {
      sendResponse({ imageSrc: null });
    }
    return true;
  }
  if (request.action === 'extractVideo') {
    const videoSrc = extractVideoFromModal();
    if (videoSrc) {
      sendResponse({ videoSrc: videoSrc });
    } else {
      sendResponse({ videoSrc: null });
    }
    return true;
  }
  if (request.action === 'extractText') {
    const text = extractTextFromModal();
    sendResponse({ text: text });
    return true;
  }
});