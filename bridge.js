(function() {
  'use strict';
  window.sendToCSharp = function(message) {
    if (window.chrome && window.chrome.webview) {
      window.chrome.webview.postMessage(JSON.stringify(message));
    } else {
      console.log('[Bridge] Dev mode:', message);
    }
  };
  if (window.chrome && window.chrome.webview) {
    window.chrome.webview.addEventListener('message', function(event) {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        window.dispatchEvent(new CustomEvent('csharp-message', { detail: data }));
      } catch(ex) {}
    });
  }
  document.addEventListener('DOMContentLoaded', function() {
    document.addEventListener('click', function(e) {
      const target = e.target.closest('[data-action]');
      if (target) {
        window.sendToCSharp({ type: 'window', action: target.getAttribute('data-action') });
      }
    });
    let isDragging = false, dragStartX = 0, dragStartY = 0;
    document.addEventListener('mousedown', function(e) {
      const dragArea = e.target.closest('[data-drag="true"]');
      if (dragArea && !e.target.closest('button') && !e.target.closest('[data-action]')) {
        isDragging = true;
        dragStartX = e.screenX;
        dragStartY = e.screenY;
        window.sendToCSharp({ type: 'drag', action: 'start', x: e.screenX, y: e.screenY });
      }
    });
    document.addEventListener('mousemove', function(e) {
      if (isDragging) {
        const deltaX = e.screenX - dragStartX;
        const deltaY = e.screenY - dragStartY;
        dragStartX = e.screenX;
        dragStartY = e.screenY;
        window.sendToCSharp({ type: 'drag', action: 'move', deltaX, deltaY });
      }
    });
    document.addEventListener('mouseup', function() {
      if (isDragging) { isDragging = false; window.sendToCSharp({ type: 'drag', action: 'end' }); }
    });
  });
})();
