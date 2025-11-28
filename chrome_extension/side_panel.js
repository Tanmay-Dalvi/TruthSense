

document.getElementById('analyzeBtn').addEventListener('click', async (event) => {
  const resultDiv = document.getElementById('imageResult');
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  resultDiv.style.display = 'none';
  resultDiv.textContent = 'Analyzing...';
  resultDiv.className = '';
  resultDiv.style.display = 'block';
  // Tell content script to set analyze flag
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    // Set page-level analyzing flag before starting image capture
    try { await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { window.__analyzing = true; } }); } catch(e) { console.warn(e); }
    await chrome.tabs.sendMessage(tab.id, { action: 'setAnalyzing', value: true });
    console.log('Sent setAnalyzing message to content script and set page flag for image');
  } catch (err) {
    console.error('Content script not available:', err);
    resultDiv.textContent = 'Error: Content script not available on this page. Please reload the dummy website.';
    resultDiv.className = 'fake';
    return;
  }

  try {
  // tab already defined above

    // Send message to content script to extract image
    let response;
    try {
      response = await chrome.tabs.sendMessage(tab.id, { action: 'extractImage' });
      console.log('Received response from content script:', response);
    } catch (err) {
      console.error('Content script not available:', err);
      resultDiv.textContent = 'Error: Content script not available on this page. Please reload the dummy website.';
      resultDiv.className = 'fake';
      return;
    }

    if (response.imageSrc) {
      try {
        const backendResponse = await fetch('http://localhost:5000/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ image_url: response.imageSrc }),
        });
        console.log('Backend response:', backendResponse);
        if (!backendResponse.ok) {
          resultDiv.textContent = `Backend error: ${backendResponse.status}`;
          resultDiv.className = 'fake';
          return;
        }
        const result = await backendResponse.json();
        console.log('Backend JSON:', result);
        // Display result
        resultDiv.innerHTML = `
          <div class="result-title">Image Analysis Result</div>
          <div class="result-verdict ${result.prediction === 'Real' ? 'real' : 'fake'}">${result.prediction === 'Real' ? 'REAL ✅' : 'FAKE ❌'}</div>
          <div class="result-details">Confidence: ${result.confidence ? (result.confidence * 100).toFixed(1) : '--'}%</div>
        `;
        resultDiv.style.display = 'block';
        // Do NOT reset __analyzing here; only reset on modal close in dummy website JS
        // Call cleanup endpoint to delete all debug images immediately
        fetch('http://localhost:5000/cleanup_debug_images', {method:'POST'});
        // Clear page-level analyzing flag only after analysis is complete
        // Don't clear the flag immediately - let user close modal manually
        console.log('Analysis complete, keeping __analyzing flag set until modal close');
      } catch (fetchError) {
        console.error('Fetch error:', fetchError);
        resultDiv.textContent = 'Error: Could not connect to backend.';
        resultDiv.className = 'fake';
          try { await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { window.__analyzing = false; } }); } catch(e){}
      }
    } else {
      resultDiv.textContent = 'No image found in modal. Please open a post detail modal first.';
      resultDiv.className = '';
        try { await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { window.__analyzing = false; } }); } catch(e){}
    }
  } catch (error) {
    console.error('Error:', error);
    resultDiv.textContent = 'Error analyzing image. Make sure the Flask server is running and CORS is enabled.';
    resultDiv.className = '';
  }
});

document.getElementById('analyzeAudioBtn').addEventListener('click', async (event) => {
  const resultDiv = document.getElementById('audioResult');
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  resultDiv.style.display = 'none';
  resultDiv.textContent = 'Analyzing audio...';
  resultDiv.className = '';
  resultDiv.style.display = 'block';

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    // Set page-level analyzing flag before starting video capture
    try { await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { window.__analyzing = true; } }); } catch(e) { console.warn(e); }
    await chrome.tabs.sendMessage(tab.id, { action: 'setAnalyzing', value: true });
    console.log('Sent setAnalyzing message to content script and set page flag for audio');
  } catch (err) {
    console.error('Content script not available:', err);
    resultDiv.textContent = 'Error: Content script not available on this page. Please reload the dummy website.';
    resultDiv.className = 'fake';
    return;
  }

  try {
    // Send message to content script to extract video
    let response;
    try {
      response = await chrome.tabs.sendMessage(tab.id, { action: 'extractVideo' });
      console.log('Received response from content script:', response);
    } catch (err) {
      console.error('Content script not available:', err);
      resultDiv.textContent = 'Error: Content script not available on this page. Please reload the dummy website.';
      resultDiv.className = 'fake';
      return;
    }

    if (response.videoSrc) {
      try {
        const backendResponse = await fetch('http://localhost:5000/analyze_audio', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ video_url: response.videoSrc }),
        });
        console.log('Backend response:', backendResponse);
        if (!backendResponse.ok) {
          resultDiv.textContent = `Backend error: ${backendResponse.status}`;
          resultDiv.className = 'fake';
          return;
        }
        const result = await backendResponse.json();
        console.log('Backend JSON:', result);
        // Display result
        resultDiv.innerHTML = `
          <div class="result-title">Audio Analysis Result</div>
          <div class="result-verdict ${result.prediction === 'Real' ? 'real' : 'fake'}">${result.prediction === 'Real' ? 'REAL ✅' : 'FAKE ❌'}</div>
          <div class="result-details">Confidence: ${result.confidence ? (result.confidence * 100).toFixed(1) : '--'}%</div>
        `;
        resultDiv.style.display = 'block';
        // Clear page-level analyzing flag
        try { await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { window.__analyzing = false; } }); } catch(e){}
      } catch (fetchError) {
        console.error('Fetch error:', fetchError);
        resultDiv.textContent = 'Error: Could not connect to backend.';
        resultDiv.className = 'fake';
          try { await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { window.__analyzing = false; } }); } catch(e){}
      }
    } else {
      resultDiv.textContent = 'No video found in modal. Please open a post detail modal with video first.';
      resultDiv.className = '';
        try { await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { window.__analyzing = false; } }); } catch(e){}
    }
  } catch (error) {
    console.error('Error:', error);
    resultDiv.textContent = 'Error analyzing audio. Make sure the Flask server is running and CORS is enabled.';
    resultDiv.className = '';
  }
});

document.getElementById('analyzeNewsBtn').addEventListener('click', async (event) => {
  const resultDiv = document.getElementById('newsResult');
  const newsOptions = document.getElementById('newsOptions');
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();

  // Toggle news options visibility
  if (newsOptions.style.display === 'none') {
    newsOptions.style.display = 'block';
  resultDiv.style.display = 'none';
  resultDiv.textContent = 'Select news type and click Analyze News again.';
  resultDiv.className = '';
  resultDiv.style.display = 'block';
    return;
  }

  // Get selected news type
  const newsType = document.querySelector('input[name="newsType"]:checked').value;

  resultDiv.style.display = 'none';
  resultDiv.textContent = `Analyzing ${newsType}-based news...`;
  resultDiv.className = '';
  resultDiv.style.display = 'block';

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    // Set page-level analyzing flag
    try { await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { window.__analyzing = true; } }); } catch(e) { console.warn(e); }
    await chrome.tabs.sendMessage(tab.id, { action: 'setAnalyzing', value: true });
    console.log('Sent setAnalyzing message for news analysis');

    try {
      let response;
      if (newsType === 'text') {
        // Extract text from modal
        response = await chrome.tabs.sendMessage(tab.id, { action: 'extractText' });
        console.log('Received text response:', response);
      } else {
        // Extract image from modal
        response = await chrome.tabs.sendMessage(tab.id, { action: 'extractImage' });
        console.log('Received image response:', response);
      }

      if ((newsType === 'text' && response.text) || (newsType === 'image' && response.imageSrc)) {
        try {
          const backendResponse = await fetch('http://localhost:5000/analyze_news', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              type: newsType,
              content: newsType === 'text' ? response.text : response.imageSrc
            }),
          });
          console.log('Backend response:', backendResponse);
          if (!backendResponse.ok) {
            resultDiv.textContent = `Backend error: ${backendResponse.status}`;
            resultDiv.className = 'fake';
            return;
          }
          const result = await backendResponse.json();
          console.log('Backend JSON:', result);

          // Display result
          let resultHtml = `
            <div class="result-title">News Analysis Result</div>
            <div class="result-verdict ${result.verdict && result.verdict.toUpperCase().includes('TRUE') ? 'real' : 'fake'}">${result.verdict ? result.verdict.toUpperCase() : ''}</div>
            <div class="result-details">Confidence: ${result.confidence ? (result.confidence * 100).toFixed(1) : '--'}%</div>
          `;
          // Add clickable sources only for verified/likely true news
          if ((result.verdict && (result.verdict.includes('TRUE') || result.verdict.includes('VERIFIED') || result.verdict.includes('LIKELY TRUE')))
              && result.sources && result.sources.length > 0) {
            resultHtml += '<div style="margin-top:10px;"><strong>Sources:</strong><br>';
            result.sources.slice(0, 2).forEach(source => {
              resultHtml += `<a href="${source.url}" target="_blank" style="color:#512da8;text-decoration:none;display:block;margin-top:5px;font-size:12px;">${source.title}</a>`;
            });
            resultHtml += '</div>';
          }
          resultDiv.innerHTML = resultHtml;
          resultDiv.style.display = 'block';

          // Clear analyzing flag
          setTimeout(() => {
            try { chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { window.__analyzing = false; } }); } catch(e){}
          }, 2000);

        } catch (fetchError) {
          console.error('Fetch error:', fetchError);
          resultDiv.textContent = 'Error: Could not connect to backend.';
          resultDiv.className = 'fake';
          try { chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { window.__analyzing = false; } }); } catch(e){}
        }
      } else {
        resultDiv.textContent = `No ${newsType} content found in modal. Please open a post detail modal first.`;
        resultDiv.className = '';
        try { chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { window.__analyzing = false; } }); } catch(e){}
      }
    } catch (err) {
      console.error('Content script not available:', err);
      resultDiv.textContent = 'Error: Content script not available on this page. Please reload the dummy website.';
      resultDiv.className = 'fake';
      return;
    }
  } catch (error) {
    console.error('Error:', error);
    resultDiv.textContent = 'Error analyzing news. Make sure the Flask server is running and CORS is enabled.';
    resultDiv.className = '';
  }
});