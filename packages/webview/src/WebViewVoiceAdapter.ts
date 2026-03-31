import { RefObject } from 'react';

import type { WebViewAdapter } from '@rn-voice-a11y/core';

/**
 * WebView adapter for voice-driven interaction with web content.
 * Injects JavaScript to read aria-labels, data-testid, visible text,
 * and execute element.click() / input.value = assignments.
 */
export class WebViewVoiceAdapter implements WebViewAdapter {
  onMessage: (msg: string) => void = () => {};

  private webViewRef: RefObject<{ injectJavaScript: (js: string) => void } | null>;

  constructor(webViewRef: RefObject<{ injectJavaScript: (js: string) => void } | null>) {
    this.webViewRef = webViewRef;
  }

  inject(js: string): void {
    if (this.webViewRef.current) {
      this.webViewRef.current.injectJavaScript(js);
    }
  }

  /**
   * Reads the accessibility tree from the WebView DOM.
   * Returns elements with their type, label, and testID.
   */
  readScreenContext(): void {
    const script = `
      (function() {
        var elements = [];
        var nodes = document.querySelectorAll('[aria-label], [data-testid], button, a, input, textarea, select');
        nodes.forEach(function(el) {
          elements.push({
            type: el.tagName.toLowerCase(),
            label: el.getAttribute('aria-label') || el.textContent?.trim().substring(0, 50) || '',
            testID: el.getAttribute('data-testid') || ''
          });
        });
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'screen_context', elements: elements }));
      })();
      true;
    `;
    this.inject(script);
  }

  /**
   * Clicks an element by its aria-label or visible text.
   */
  tapElement(label: string): void {
    const script = `
      (function() {
        var el = document.querySelector('[aria-label="${label}"]') ||
                 Array.from(document.querySelectorAll('button, a, [role="button"]'))
                   .find(function(e) { return e.textContent?.trim().toLowerCase() === '${label.toLowerCase()}'; });
        if (el) {
          el.click();
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'tap_result', success: true, label: '${label}' }));
        } else {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'tap_result', success: false, label: '${label}' }));
        }
      })();
      true;
    `;
    this.inject(script);
  }

  /**
   * Fills an input field identified by aria-label, name, or placeholder.
   */
  fillField(field: string, value: string): void {
    const script = `
      (function() {
        var el = document.querySelector('[aria-label="${field}"]') ||
                 document.querySelector('[name="${field}"]') ||
                 document.querySelector('[placeholder*="${field}" i]');
        if (el) {
          el.value = '${value}';
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'fill_result', success: true }));
        } else {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'fill_result', success: false }));
        }
      })();
      true;
    `;
    this.inject(script);
  }
}
