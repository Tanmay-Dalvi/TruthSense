// Background script for Deepfake Detector extension

chrome.runtime.onInstalled.addListener(() => {
  console.log('Deepfake Detector extension installed');
});

chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ tabId: tab.id });
});