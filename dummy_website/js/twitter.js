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
    // Allow clicks on modal close buttons
    if (target.closest('.modal') && (target.classList.contains('btn-close') || target.getAttribute('data-bs-dismiss') === 'modal')) {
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

// Twitter Modernized JS
const feedSection = document.getElementById('feed');
const profileSection = document.getElementById('profile');
const tweetDetail = document.getElementById('tweetDetail');
const userTweetsDiv = document.getElementById('userTweets');
const tweetTypeSelect = document.getElementById('tweetType');
const mediaUploadInput = document.getElementById('mediaUpload');

let userTweetCount = 1;

const defaultProfiles = [
  'assets/myprofileimg.jpg',
  'assets/profileimg1.jpg',
  'assets/profileimg2.jpg'
];

// Hardcoded tweets
const tweets = [
  {
    username: "realDonaldTrump",
    profilePic: defaultProfiles[1 + Math.floor(Math.random()*2)],
    media: "assets/images/twitterpost1.png",
    type: "image",
    caption: "Bihar assembly polls: Jolt for NDA after LJP(RV) candidate's nomination papers rejected"
  },
  {
    username: "puneNews",
    profilePic: defaultProfiles[1 + Math.floor(Math.random()*2)],
    type: "text",
    caption: "The bomb blast took place in Shaniwarwada, Pune on 5th October morning."
  },
  {
    username: "cryptoWatch",
    profilePic: defaultProfiles[1 + Math.floor(Math.random()*2)],
    media: "assets/images/twitterpost3.png",
    type: "image",
    caption: "Bollywood Superstar Amir Khan dies in a car accident"
  },
  {
    username: "indiaToday",
    profilePic: defaultProfiles[1 + Math.floor(Math.random()*2)],
    media: "assets/images/twitterpost4.png",
    type: "image",
    caption: "China Eastern Ailines to resume flights between Shangai an Delhi from Nov 9."
  },
  {
    username: "bollyBuzz",
    profilePic: defaultProfiles[1 + Math.floor(Math.random()*2)],
    type: "text",
    caption: "Sonam Kapoor Opens Café Where Only People With Designer Outfits Are Allowed."
  },
  {
    username: "pakistanNews",
    profilePic: defaultProfiles[1 + Math.floor(Math.random()*2)],
    type: "text",
    caption: "Pakistan Summons Afghan Envoy Over Joint Statement During India Visit."
  },
  {
    username: "sportsIndia",
    profilePic: defaultProfiles[1 + Math.floor(Math.random()*2)],
    media: "assets/images/twitterpost7.png",
    type: "image",
    caption: "Mukesh Ambani got arrested, because of Money Laundering."
  },
  {
    username: "elonMusk",
    profilePic: defaultProfiles[1 + Math.floor(Math.random()*2)],
    type: "text",
    caption: "Elon Musk's xAI may have hired two researchers from Nvidia to build these new AI models"
  },
  {
    username: "eduSummit",
    profilePic: defaultProfiles[1 + Math.floor(Math.random()*2)],
    type: "text",
    caption: "World Education Summit Announces New Global Standard: All Students Must Graduate with at Least One New Language and Two New Skills by 2030"
  },
  {
    username: "wallStreet",
    profilePic: defaultProfiles[1 + Math.floor(Math.random()*2)],
    media: "assets/images/twitterpost10.png",
    type: "image",
    caption: "I have had conversations with lawyers...: Omar says he is considering becoming a party to JK statehood case in SC."
  }
];

function showSection(section) {
  feedSection.style.display = section === 'feed' ? 'block' : 'none';
  profileSection.style.display = section === 'profile' ? 'block' : 'none';
}

function renderFeed() {
  feedSection.innerHTML = tweets.map((tweet, idx) => `
    <div class="card mb-4" style="cursor:pointer;" onclick="showTweetDetail(${idx})">
      <div class="card-body text-center">
        <div class="d-flex align-items-center justify-content-center mb-2">
          <img src="${tweet.profilePic}" class="rounded-circle me-2" width="40" height="40">
          <span class="fw-bold">@${tweet.username}</span>
        </div>
        ${tweet.type === 'image' ? `<div class="d-flex justify-content-center"><img src="${tweet.media}" class="img-fluid rounded mb-2" alt="Tweet Image" style="max-width:350px;display:block;"></div>` : ''}
        <p class="mb-2">${tweet.caption}</p>
        <div class="d-flex justify-content-center align-items-center gap-4">
          <span><i class="fa fa-heart me-1"></i> ${Math.floor(Math.random()*900+100)}</span>
          <span><i class="fa fa-comment me-1"></i> ${Math.floor(Math.random()*90+10)}</span>
          <span><i class="fa fa-share me-1"></i> ${Math.floor(Math.random()*30+5)}</span>
        </div>
      </div>
    </div>
  `).join('');
}

// Fix tweet saving logic (ensure caption is set and not undefined)
window.postUserTweet = function() {
  const typeSelect = document.getElementById('tweetType');
  const inputField = document.getElementById('tweetInput');
  const type = typeSelect ? typeSelect.value : 'text';
  const caption = inputField ? inputField.value.trim() : '';
  let media = '';
  if (!caption) return; // Prevent blank tweets
  if (type === 'image') {
    const fileInput = document.getElementById('tweetImageInput');
    if (fileInput && fileInput.files && fileInput.files[0]) {
      const reader = new FileReader();
      reader.onload = function(e) {
        media = e.target.result;
        saveUserTweet(type, caption, media);
      };
      reader.readAsDataURL(fileInput.files[0]);
      return;
    }
  }
  saveUserTweet(type, caption, media);
};

function saveUserTweet(type, caption, media) {
  const userTweets = JSON.parse(localStorage.getItem('twitterUserTweets') || '[]');
  userTweets.push({
    type: type || 'text',
    caption: caption ? caption : '',
    media: media ? media : '',
    likes: Math.floor(Math.random()*900+100),
    comments: Math.floor(Math.random()*90+10),
    shares: Math.floor(Math.random()*30+5)
  });
  localStorage.setItem('twitterUserTweets', JSON.stringify(userTweets));
  renderUserTweets();
}

function renderUserTweets() {
  userTweetsDiv.innerHTML = '';
  const userTweets = JSON.parse(localStorage.getItem('twitterUserTweets') || '[]');
  userTweets.forEach((tweet, idx) => {
    let tweetText = '';
    if (tweet.caption !== undefined && tweet.caption !== null) {
      tweetText = tweet.caption;
    } else if (tweet.text !== undefined && tweet.text !== null) {
      tweetText = tweet.text;
    }
    userTweetsDiv.innerHTML += `
      <div class="card mb-4" style="cursor:pointer;" onclick="showUserTweetDetail(${idx})">
        <div class="card-body">
          <div class="d-flex align-items-center mb-2">
            <img src="assets/myprofileimg.jpg" class="rounded-circle me-2" width="40" height="40">
            <span class="fw-bold">@You</span>
            <button class="btn btn-outline-danger btn-sm ms-auto" onclick="event.stopPropagation();deleteUserTweet(${idx})"><i class="fa fa-trash"></i></button>
          </div>
          ${tweet.type === 'image' && tweet.media ? `<div class="d-flex justify-content-center"><img src="${tweet.media}" class="img-fluid rounded mb-2" alt="User Tweet Image" style="max-width:350px;display:block;"></div>` : ''}
          <p class="mb-2 text-start">${tweetText}</p>
          <div class="d-flex justify-content-start align-items-center gap-4">
            <span><i class="fa fa-heart me-1"></i> ${tweet.likes || Math.floor(Math.random()*900+100)}</span>
            <span><i class="fa fa-comment me-1"></i> ${tweet.comments || Math.floor(Math.random()*90+10)}</span>
            <span><i class="fa fa-share me-1"></i> ${tweet.shares || Math.floor(Math.random()*30+5)}</span>
          </div>
        </div>
      </div>
    `;
  });
}

window.showSection = showSection;

window.showTweetDetail = function(idx) {
  const tweet = tweets[idx];
  const modalContent = document.querySelector('#tweetDetail .modal-content');
  modalContent.innerHTML = `
    <div class="p-3 text-center">
      <div class="mb-2">
        <span class="fw-bold">@${tweet.username}</span>
      </div>
      ${tweet.type === 'image' ? `<div class="d-flex justify-content-center"><img src="${tweet.media}" class="img-fluid rounded mb-2" alt="Tweet Image" style="max-width:350px;"></div>` : ''}
      <p class="mb-2">${tweet.caption}</p>
      <div class="d-flex justify-content-center align-items-center gap-4">
        <span><i class="fa fa-heart me-1"></i> ${Math.floor(Math.random()*900+100)}</span>
        <span><i class="fa fa-comment me-1"></i> ${Math.floor(Math.random()*90+10)}</span>
        <span><i class="fa fa-share me-1"></i> ${Math.floor(Math.random()*30+5)}</span>
      </div>
      <button class="btn btn-secondary mt-3 w-100" id="closeTweetModalBtn" data-bs-dismiss="modal">Close</button>
    </div>
  `;
  const modal = new bootstrap.Modal(document.getElementById('tweetDetail'));
  modal.show();
  // Set __analyzing to false initially when modal opens
  window.__analyzing = false;
  // Only reset __analyzing when user clicks close
  setTimeout(() => {
    const closeBtn = document.getElementById('closeTweetModalBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        console.log('Tweet modal close button clicked, resetting __analyzing flag');
        window.__analyzing = false;
      });
    }
  }, 500);
};

window.showUserTweetDetail = function(idx) {
  const userTweets = JSON.parse(localStorage.getItem('twitterUserTweets') || '[]');
  const tweet = userTweets[idx];
  let tweetText = '';
  if (tweet.caption !== undefined && tweet.caption !== null) {
    tweetText = tweet.caption;
  } else if (tweet.text !== undefined && tweet.text !== null) {
    tweetText = tweet.text;
  }
  const modalContent = document.querySelector('#tweetDetail .modal-content');
  modalContent.innerHTML = `
    <div class="p-3 text-center">
      <div class="d-flex align-items-center justify-content-center mb-2">
        <img src="assets/myprofileimg.jpg" class="rounded-circle me-2" width="40" height="40">
        <span class="fw-bold">@You</span>
      </div>
      ${tweet.type === 'image' && tweet.media ? `<div class="d-flex justify-content-center"><img src="${tweet.media}" class="img-fluid rounded mb-2" alt="User Tweet Image" style="max-width:350px;"></div>` : ''}
      <p class="mb-2">${tweetText}</p>
      <div class="d-flex justify-content-center align-items-center gap-4">
        <span><i class="fa fa-heart me-1"></i> ${tweet.likes || Math.floor(Math.random()*900+100)}</span>
        <span><i class="fa fa-comment me-1"></i> ${tweet.comments || Math.floor(Math.random()*90+10)}</span>
        <span><i class="fa fa-share me-1"></i> ${tweet.shares || Math.floor(Math.random()*30+5)}</span>
      </div>
      <button class="btn btn-secondary mt-3 w-100" id="closeUserTweetModalBtn" data-bs-dismiss="modal">Close</button>
    </div>
  `;
  const modal = new bootstrap.Modal(document.getElementById('tweetDetail'));
  modal.show();
  // Set __analyzing to false initially when modal opens
  window.__analyzing = false;
  // Only reset __analyzing when user clicks close
  setTimeout(() => {
    const closeBtn = document.getElementById('closeUserTweetModalBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        console.log('User tweet modal close button clicked, resetting __analyzing flag');
        window.__analyzing = false;
      });
    }
  }, 500);
};

window.deleteUserTweet = function(idx) {
  let userTweets = JSON.parse(localStorage.getItem('twitterUserTweets') || '[]');
  userTweets.splice(idx, 1);
  localStorage.setItem('twitterUserTweets', JSON.stringify(userTweets));
  renderUserTweets();
};

tweetTypeSelect.addEventListener('change', function() {
  if (this.value === 'media') {
    mediaUploadInput.classList.remove('d-none');
    mediaUploadInput.required = true;
  } else {
    mediaUploadInput.classList.add('d-none');
    mediaUploadInput.required = false;
  }
});

document.getElementById('uploadForm').onsubmit = function(e) {
  e.preventDefault();
  const type = tweetTypeSelect.value;
  const textInput = document.getElementById('tweetText');
  let userTweets = JSON.parse(localStorage.getItem('twitterUserTweets') || '[]');
  if (type === 'text') {
    userTweets.push({
      username: 'You',
      text: textInput.value,
      type: 'text',
      likes: Math.floor(Math.random()*900+100),
      comments: Math.floor(Math.random()*90+10),
      shares: Math.floor(Math.random()*30+5)
    });
    localStorage.setItem('twitterUserTweets', JSON.stringify(userTweets));
    userTweetCount++;
    renderUserTweets();
    textInput.value = '';
    return;
  }
  const file = mediaUploadInput.files[0];
  if (!file) return;
  const mediaType = file.type.startsWith('image') ? 'image' : 'video';
  const reader = new FileReader();
  reader.onload = function(evt) {
    userTweets.push({
      username: 'You',
      text: textInput.value,
      media: evt.target.result,
      type: mediaType,
      likes: Math.floor(Math.random()*900+100),
      comments: Math.floor(Math.random()*90+10),
      shares: Math.floor(Math.random()*30+5)
    });
    localStorage.setItem('twitterUserTweets', JSON.stringify(userTweets));
    userTweetCount++;
    renderUserTweets();
    mediaUploadInput.value = '';
    textInput.value = '';
  };
  reader.readAsDataURL(file);
};

// Attach modal close prevention ONCE globally
if (!window.__modalGuardAttached) {
  document.getElementById('tweetDetail').addEventListener('hide.bs.modal', function(e) {
    if (window.__analyzing) {
      console.log('Preventing tweet modal close during analysis');
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      return false;
    }
  });
  window.__modalGuardAttached = true;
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
renderUserTweets();
renderProfileHeader();