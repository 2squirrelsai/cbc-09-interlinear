/**
 * Interlinear — service worker entry.
 * Static top-level listeners only (rule 3). No globals (rule 1). No timers (rule 2).
 *
 * PREMISE: the source text is NEVER modified, hidden, collapsed or replaced.
 * A gloss you can't check against the original is a summary with extra steps.
 */
import { onAction, onInstalled, handlers } from './gloss.js';

chrome.runtime.onInstalled.addListener(onInstalled);
chrome.action.onClicked.addListener(onAction);
chrome.runtime.onMessage.addListener(handlers);
