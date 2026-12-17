// Realm Tournament — boot.
import './style.css';
import { Game } from './game.js';
import { initBlenderAssets } from './blender.js';

async function boot() {
  // Wait briefly for the pixel font so painted sign textures use it from the first frame.
  if (document.fonts && document.fonts.load) {
    try { await Promise.race([document.fonts.load('32px "VT323"'), new Promise((r) => setTimeout(r, 900))]); } catch (e) {}
  }
  // Load the Blender hero models before the first frame. A missing model falls back cleanly.
  try { await initBlenderAssets(); } catch (err) { console.warn('[Realm Tournament] Blender models unavailable:', err); }
  try {
    window.realmTournament = new Game();
  } catch (err) {
    console.error('[Realm Tournament] could not start:', err);
    const stage = document.getElementById('stage');
    if (stage) {
      const note = document.createElement('div');
      note.style.cssText = 'position:absolute;inset:auto 8% 8% 8%;z-index:60;padding:18px 20px;border:2px solid #ffd166;background:#140c34;color:#f4e8cd;font-family:VT323,monospace;font-size:22px;line-height:1.35';
      note.innerHTML = '<strong>The dream would not start.</strong><br />This PC could not open the 3D view. Update the graphics driver and try again.';
      stage.appendChild(note);
    }
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
