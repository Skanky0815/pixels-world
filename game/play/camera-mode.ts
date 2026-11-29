export const DESKTOP_FOLLOW_ZOOM = 1.35;

export function followsPixel() {
  return document.documentElement.classList.contains('follow-camera');
}
