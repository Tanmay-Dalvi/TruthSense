// Prevent unwanted navigation/refresh when extension analyze button is clicked
window.addEventListener('beforeunload', function(e) {
  if (window.__analyzing) {
    e.preventDefault();
    e.returnValue = '';
    return '';
  }
});

// Prevent form submission refresh for any forms that might be triggered
document.addEventListener('submit', function(e) {
  if (window.__analyzing) {
    e.preventDefault();
    return false;
  }
});

// Prevent navigation when analyzing
document.addEventListener('click', function(e) {
  if (window.__analyzing) {
    const target = e.target;
    // Allow clicks on modal close buttons and extension buttons
    if (target.closest('.modal') && (target.classList.contains('btn-close') || target.getAttribute('data-bs-dismiss') === 'modal' || target.id === 'closeModalBtn' || target.id === 'closeReelModalBtn' || target.id === 'closeUserReelModalBtn')) {
      return; // Allow modal close
    }
    // Prevent navigation clicks during analysis
    if (target.tagName === 'A' || target.closest('a') || target.onclick) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }
}, true); // Use capture phase
// Instagram Modernized JS
const feedSection = document.getElementById('feed');
const reelsSection = document.getElementById('reels');
const profileSection = document.getElementById('profile');
const postDetail = document.getElementById('postDetail');
const userPostsDiv = document.getElementById('userPosts');
const userReelsDiv = document.getElementById('userReels');

let userPostCount = 1;
let userReelCount = 1;

const defaultProfiles = [
  'assets/myprofileimg.jpg',
  'assets/profileimg1.jpg',
  'assets/profileimg2.jpg'
];

// Hardcoded posts
const posts = Array.from({length: 10}, (_, i) => {
  const profilePic = defaultProfiles[1 + Math.floor(Math.random()*2)];
  let caption;
  if ([0,1,4,6,7].includes(i)) caption = "This is a Real Image";
  else caption = "This is a DeepFake Image";
  return {
    id: i,
    username: `instauser${i+1}`,
    timestamp: `${Math.floor(Math.random()*59)+1} min ago`,
    caption,
    media: `assets/images/instapost${i+1}.jpg`,
    type: 'image',
    profilePic,
    likes: Math.floor(Math.random()*900+100),
    comments: Math.floor(Math.random()*90+10),
    shares: Math.floor(Math.random()*30+5)
  };
});

// Hardcoded reels (only first 4 have actual media files)
const reels = Array.from({length: 4}, (_, i) => {
  const profilePic = defaultProfiles[1 + Math.floor(Math.random()*2)];
  let caption;
  if ([0,1].includes(i)) caption = "Media with Real Audio";
  else caption = "Media with Fake/Spoof Audio";
  return {
    id: i,
    username: `instareeler${i+1}`,
    media: `assets/videos/instareel${i+1}.mp4`,
    caption,
    profilePic,
    likes: Math.floor(Math.random()*900+100),
    comments: Math.floor(Math.random()*90+10),
    shares: Math.floor(Math.random()*30+5)
  };
});

function showSection(section) {
  feedSection.style.display = section === 'feed' ? 'block' : 'none';
  reelsSection.style.display = section === 'reels' ? 'block' : 'none';
  profileSection.style.display = section === 'profile' ? 'block' : 'none';
}

function renderFeed() {
  feedSection.innerHTML = posts.map((post, idx) => `
    <div class="card mb-4">
      <div class="card-body text-center">
        <div class="d-flex align-items-center justify-content-center mb-2">
          <img src="${post.profilePic}" class="rounded-circle me-2" width="40" height="40">
          <span class="fw-bold">@${post.username}</span>
          <span class="ms-auto text-muted small">${post.timestamp}</span>
        </div>
        <div class="d-flex justify-content-center">
          <img src="${post.media}" class="img-fluid rounded mb-2" alt="Post" data-media="image" style="max-width:350px;cursor:pointer;display:block;" onclick="showPostDetail(${idx}, 'feed')">
        </div>
        <p class="mb-2">${post.caption}</p>
        <div class="d-flex justify-content-center align-items-center gap-4">
          <span><i class="fa fa-heart me-1"></i> ${post.likes}</span>
          <span><i class="fa fa-comment me-1"></i> ${post.comments}</span>
          <span><i class="fa fa-share me-1"></i> ${post.shares}</span>
        </div>
      </div>
    </div>
  `).join('');
}

function renderReels() {
  reelsSection.innerHTML = reels.map((reel, idx) => `
    <div class="card mb-4" style="cursor:pointer;" onclick="showReelDetail(${idx})">
      <div class="card-body text-center">
        <div class="d-flex align-items-center justify-content-center mb-2">
          <img src="${reel.profilePic}" class="rounded-circle me-2" width="40" height="40">
          <span class="fw-bold">@${reel.username}</span>
        </div>
        <div style="width:320px; height:570px; margin:auto; position:relative;">
          <video id="reelVideo${idx}" src="${reel.media}" class="img-fluid rounded mb-2" controls style="width:100%; height:100%; object-fit:cover; position:absolute; top:0; left:0; pointer-events:none;"></video>
        </div>
        <p class="mb-2">${reel.caption}</p>
        <div class="d-flex justify-content-center align-items-center gap-4">
          <span><i class="fa fa-heart me-1"></i> ${reel.likes}</span>
          <span><i class="fa fa-comment me-1"></i> ${reel.comments}</span>
          <span><i class="fa fa-share me-1"></i> ${reel.shares}</span>
        </div>
      </div>
    </div>
  `).join('');
}

function renderUserPosts() {
  userPostsDiv.innerHTML = '';
  const userPosts = JSON.parse(localStorage.getItem('instaUserPosts') || '[]');
  userPosts.forEach((post, idx) => {
    userPostsDiv.innerHTML += `
      <div class="col-12 col-md-6">
        <div class="card user-post">
          <div class="card-body text-center">
            <div class="d-flex align-items-center justify-content-center mb-2">
              <img src="assets/myprofileimg.jpg" class="rounded-circle me-2" width="40" height="40">
              <span class="fw-bold">@You</span>
              <button class="btn btn-outline-danger btn-sm ms-auto" onclick="deleteUserPost(${idx})"><i class="fa fa-trash"></i></button>
            </div>
            <div class="d-flex justify-content-center">
              ${post.type === 'image' ? `<img src="${post.media}" class="img-fluid rounded mb-2" alt="User Post ${idx+1}" data-media="image" style="max-width:350px;cursor:pointer;display:block;" onclick="showPostDetail(${idx}, 'user')">` : `<video src="${post.media}" class="img-fluid rounded mb-2" controls data-media="video" style="max-width:350px;cursor:pointer;display:block;" onclick="showPostDetail(${idx}, 'user')"></video>`}
            </div>
            <p class="mb-2">${post.caption}</p>
            <div class="d-flex justify-content-center align-items-center gap-4">
              <span><i class="fa fa-heart me-1"></i> ${post.likes || Math.floor(Math.random()*900+100)}</span>
              <span><i class="fa fa-comment me-1"></i> ${post.comments || Math.floor(Math.random()*90+10)}</span>
              <span><i class="fa fa-share me-1"></i> ${post.shares || Math.floor(Math.random()*30+5)}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  });
}

function renderUserReels() {
  userReelsDiv.innerHTML = '';
  const userReels = JSON.parse(localStorage.getItem('instaUserReels') || '[]');
  userReels.forEach((reel, idx) => {
    userReelsDiv.innerHTML += `
      <div class="col-12 col-md-6">
        <div class="card user-reel">
          <div class="card-body text-center">
            <div class="d-flex align-items-center justify-content-center mb-2">
              <img src="assets/myprofileimg.jpg" class="rounded-circle me-2" width="40" height="40">
              <span class="fw-bold">@You</span>
              <button class="btn btn-outline-danger btn-sm ms-auto" onclick="deleteUserReel(${idx})"><i class="fa fa-trash"></i></button>
            </div>
            <div style="width:320px; height:570px; margin:auto; position:relative;">
              <video id="userReelVideo${idx}" src="${reel.media}" class="img-fluid rounded mb-2" controls data-media="video" style="width:100%; height:100%; object-fit:cover; cursor:pointer; position:absolute; top:0; left:0;" onclick="showReelDetailUser(${idx})"></video>
            </div>
            <p class="mb-2">${reel.caption}</p>
            <div class="d-flex justify-content-center align-items-center gap-4">
              <span><i class="fa fa-heart me-1"></i> ${reel.likes || Math.floor(Math.random()*900+100)}</span>
              <span><i class="fa fa-comment me-1"></i> ${reel.comments || Math.floor(Math.random()*90+10)}</span>
              <span><i class="fa fa-share me-1"></i> ${reel.shares || Math.floor(Math.random()*30+5)}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  });
}

window.showSection = showSection;

window.showPostDetail = function(idx, source) {
  let post;
  let profilePic;
  if (source === 'feed') {
    post = posts[idx];
    profilePic = post.profilePic;
  } else {
    const userPosts = JSON.parse(localStorage.getItem('instaUserPosts') || '[]');
    post = userPosts[idx];
    profilePic = 'assets/myprofileimg.jpg';
  }
  postDetail.querySelector('.modal-content').innerHTML = `
    <div class="p-3 text-center">
      <div class="mb-2">
        <span class="fw-bold">@${post.username || 'You'}</span>
      </div>
      <div class="d-flex justify-content-center">
        ${post.type === 'image' ? `<img src="${post.media}" class="img-fluid rounded mb-2" alt="Post Detail" data-media="image" style="max-width:350px;">` : `<video src="${post.media}" class="img-fluid rounded mb-2" controls data-media="video" style="max-width:350px;"></video>`}
      </div>
      <p class="mb-2">${post.caption}</p>
      <div class="d-flex justify-content-center align-items-center gap-4">
        <span><i class="fa fa-heart me-1"></i> ${post.likes || Math.floor(Math.random()*900+100)}</span>
        <span><i class="fa fa-comment me-1"></i> ${post.comments || Math.floor(Math.random()*90+10)}</span>
        <span><i class="fa fa-share me-1"></i> ${post.shares || Math.floor(Math.random()*30+5)}</span>
      </div>
      <button class="btn btn-secondary mt-3 w-100" id="closeModalBtn" data-bs-dismiss="modal">Close</button>
    </div>
  `;
  const modal = new bootstrap.Modal(postDetail);
  modal.show();
  // Set __analyzing to false initially when modal opens
  window.__analyzing = false;
  // Only reset __analyzing when user clicks close
  setTimeout(() => {
    const closeBtn = document.getElementById('closeModalBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        console.log('Modal close button clicked, resetting __analyzing flag');
        window.__analyzing = false;
      });
    }
  }, 500);

// Attach modal close prevention ONCE globally
if (!window.__modalGuardAttached) {
  postDetail.addEventListener('hide.bs.modal', function(e) {
    if (window.__analyzing) {
      console.log('Preventing modal close during analysis');
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      return false;
    }
  });
  window.__modalGuardAttached = true;
}

// Additional protection against navigation
window.addEventListener('popstate', function(e) {
  if (window.__analyzing) {
    console.log('Preventing navigation during analysis');
    e.preventDefault();
    history.pushState(null, null, window.location.href);
  }
});

// Prevent hash changes during analysis
window.addEventListener('hashchange', function(e) {
  if (window.__analyzing) {
    console.log('Preventing hash change during analysis');
    e.preventDefault();
  }
});
};

window.showReelDetail = function(idx) {
  // Pause all main page videos when opening modal
  const allMainVideos = reelsSection.querySelectorAll('video');
  allMainVideos.forEach(v => { v.pause && v.pause(); v.currentTime = 0; });
  const reel = reels[idx];
  postDetail.querySelector('.modal-content').innerHTML = `
    <div class="p-3 text-center">
      <div class="d-flex align-items-center justify-content-center mb-2">
        <img src="${reel.profilePic}" class="rounded-circle me-2" width="40" height="40">
        <span class="fw-bold">@${reel.username}</span>
      </div>
      <div style="width:320px; height:570px; margin:auto; position:relative;">
        <video id="modalReelVideo" src="${reel.media}" class="img-fluid rounded mb-2" controls autoplay data-media="video" style="width:100%; height:100%; object-fit:cover; position:absolute; top:0; left:0;"></video>
      </div>
      <p class="mb-2">${reel.caption}</p>
      <div class="d-flex justify-content-center align-items-center gap-4">
        <span><i class="fa fa-heart me-1"></i> ${reel.likes}</span>
        <span><i class="fa fa-comment me-1"></i> ${reel.comments}</span>
        <span><i class="fa fa-share me-1"></i> ${reel.shares}</span>
      </div>
      <button class="btn btn-secondary mt-3 w-100" data-bs-dismiss="modal" id="closeReelModalBtn">Close</button>
    </div>
  `;
  const modal = new bootstrap.Modal(postDetail);
  modal.show();
  // Set __analyzing to false initially when modal opens
  window.__analyzing = false;
  // Always stop modal video when modal is closed (close button or clicking outside)
  function stopModalVideo() {
    const modalVideo = document.getElementById('modalReelVideo');
    if (modalVideo) { modalVideo.pause(); modalVideo.currentTime = 0; }
  }
  const closeBtn = document.getElementById('closeReelModalBtn');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      console.log('Reel modal close button clicked, resetting __analyzing flag');
      stopModalVideo();
      window.__analyzing = false;
    });
  }
  postDetail.addEventListener('hidden.bs.modal', function() {
    console.log('Reel modal hidden, resetting __analyzing flag');
    stopModalVideo();
    window.__analyzing = false;
  }, { once: true });
};

window.showReelDetailUser = function(idx) {
  // Pause the main page video for this reel in profile tab
  const mainVideo = document.getElementById(`userReelVideo${idx}`);
  if (mainVideo) { mainVideo.pause(); mainVideo.currentTime = 0; }
  const userReels = JSON.parse(localStorage.getItem('instaUserReels') || '[]');
  const reel = userReels[idx];
  postDetail.querySelector('.modal-content').innerHTML = `
    <div class="p-3 text-center">
      <div class="d-flex align-items-center justify-content-center mb-2">
        <img src="assets/myprofileimg.jpg" class="rounded-circle me-2" width="40" height="40">
        <span class="fw-bold">@You</span>
      </div>
      <div style="width:320px; height:570px; margin:auto; position:relative;">
        <video id="modalUserReelVideo" src="${reel.media}" class="img-fluid rounded mb-2" controls autoplay data-media="video" style="width:100%; height:100%; object-fit:cover; position:absolute; top:0; left:0;"></video>
      </div>
      <p class="mb-2">${reel.caption}</p>
      <div class="d-flex justify-content-center align-items-center gap-4">
        <span><i class="fa fa-heart me-1"></i> ${reel.likes || Math.floor(Math.random()*900+100)}</span>
        <span><i class="fa fa-comment me-1"></i> ${reel.comments || Math.floor(Math.random()*90+10)}</span>
        <span><i class="fa fa-share me-1"></i> ${reel.shares || Math.floor(Math.random()*30+5)}</span>
      </div>
      <button class="btn btn-secondary mt-3 w-100" data-bs-dismiss="modal" id="closeUserReelModalBtn">Close</button>
    </div>
  `;
  const modal = new bootstrap.Modal(postDetail);
  modal.show();
  // Set __analyzing to false initially when modal opens
  window.__analyzing = false;
  // Always stop modal video when modal is closed (close button or clicking outside)
  function stopModalVideo() {
    const modalVideo = document.getElementById('modalUserReelVideo');
    if (modalVideo) { modalVideo.pause(); modalVideo.currentTime = 0; }
  }
  const closeBtn = document.getElementById('closeUserReelModalBtn');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      console.log('User reel modal close button clicked, resetting __analyzing flag');
      stopModalVideo();
      window.__analyzing = false;
    });
  }
  postDetail.addEventListener('hidden.bs.modal', function() {
    console.log('User reel modal hidden, resetting __analyzing flag');
    stopModalVideo();
    window.__analyzing = false;
  }, { once: true });
};

window.deleteUserPost = function(idx) {
  let userPosts = JSON.parse(localStorage.getItem('instaUserPosts') || '[]');
  userPosts.splice(idx, 1);
  localStorage.setItem('instaUserPosts', JSON.stringify(userPosts));
  renderUserPosts();
};

window.deleteUserReel = function(idx) {
  let userReels = JSON.parse(localStorage.getItem('instaUserReels') || '[]');
  userReels.splice(idx, 1);
  localStorage.setItem('instaUserReels', JSON.stringify(userReels));
  renderUserReels();
};

document.getElementById('uploadPostForm').onsubmit = function(e) {
  e.preventDefault();
  const fileInput = document.getElementById('mediaUploadPost');
  const captionInput = document.getElementById('captionPost');
  const file = fileInput.files[0];
  if (!file) return;
  const type = file.type.startsWith('image') ? 'image' : 'video';
  const reader = new FileReader();
  reader.onload = function(evt) {
    let userPosts = JSON.parse(localStorage.getItem('instaUserPosts') || '[]');
    const mediaName = `assets/images/instauserpost${userPostCount}.${type === 'image' ? 'jpg' : 'mp4'}`;
    userPosts.push({
      username: 'You',
      caption: captionInput.value,
      media: evt.target.result,
      type,
      likes: Math.floor(Math.random()*900+100),
      comments: Math.floor(Math.random()*90+10),
      shares: Math.floor(Math.random()*30+5)
    });
    localStorage.setItem('instaUserPosts', JSON.stringify(userPosts));
    userPostCount++;
    renderUserPosts();
    fileInput.value = '';
    captionInput.value = '';
  };
  reader.readAsDataURL(file);
};

document.getElementById('uploadReelForm').onsubmit = function(e) {
  e.preventDefault();
  const fileInput = document.getElementById('mediaUploadReel');
  const captionInput = document.getElementById('captionReel');
  const file = fileInput.files[0];
  if (!file) return;
  const type = 'video';
  const reader = new FileReader();
  reader.onload = function(evt) {
    let userReels = JSON.parse(localStorage.getItem('instaUserReels') || '[]');
    const mediaName = `assets/videos/instauserreel${userReelCount}.mp4`;
    userReels.push({
      username: 'You',
      caption: captionInput.value,
      media: evt.target.result,
      type,
      likes: Math.floor(Math.random()*900+100),
      comments: Math.floor(Math.random()*90+10),
      shares: Math.floor(Math.random()*30+5)
    });
    localStorage.setItem('instaUserReels', JSON.stringify(userReels));
    userReelCount++;
    renderUserReels();
    fileInput.value = '';
    captionInput.value = '';
  };
  reader.readAsDataURL(file);
};

// Tab switching for profile
const postsTab = document.getElementById('posts-tab');
const reelsTab = document.getElementById('reels-tab');
const postsPane = document.getElementById('posts');
const reelsPane = document.getElementById('reelsTab');
if (postsTab && reelsTab && postsPane && reelsPane) {
  postsTab.addEventListener('click', () => {
    postsPane.classList.add('show', 'active');
    reelsPane.classList.remove('show', 'active');
  });
  reelsTab.addEventListener('click', () => {
    reelsPane.classList.add('show', 'active');
    postsPane.classList.remove('show', 'active');
  });
}

// Show profile pic and user id in profile page
function renderProfileHeader() {
  const profileHeader = document.createElement('div');
  profileHeader.className = 'd-flex align-items-center mb-4';
  profileHeader.innerHTML = `
    <img src="assets/myprofileimg.jpg" class="rounded-circle me-3" width="64" height="64">
    <div>
      <div class="fw-bold" style="font-size:1.3em;">@You</div>
      <div class="text-muted">My Profile</div>
    </div>
  `;
  const profileSection = document.getElementById('profile');
  if (profileSection) {
    profileSection.insertBefore(profileHeader, profileSection.firstChild);
  }
}

renderFeed();
renderReels();
renderUserPosts();
renderUserReels();
renderProfileHeader();
renderFeed();
renderReels();
renderUserPosts();