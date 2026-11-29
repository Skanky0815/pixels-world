import { onLanguageChange, t } from '../../shared/i18n/locale';

/** Menus remain usable upright; entering the game requires landscape on touch devices. */
export class TouchOrientationGuard {
  private readonly portrait = matchMedia('(any-pointer: coarse) and (aspect-ratio < 1/1)');
  private readonly dialog = document.createElement('dialog');
  private readonly title = document.createElement('h2');
  private readonly message = document.createElement('p');
  private readonly menu = document.createElement('button');
  private readonly observer = new MutationObserver(() => this.update());
  private readonly removeLanguage: () => void;

  // eslint-disable-next-line max-lines-per-function -- Ein nativer Dialog und alle Lebenszyklus-Listener werden gemeinsam aufgebaut.
  constructor() {
    this.dialog.className = 'orientation-guard';
    this.dialog.setAttribute('aria-labelledby', 'orientation-title');
    this.dialog.setAttribute('aria-describedby', 'orientation-message');
    this.dialog.innerHTML = '<span aria-hidden="true">↻</span>';
    this.title.id = 'orientation-title';
    this.title.tabIndex = -1;
    this.title.setAttribute('autofocus', '');
    this.message.id = 'orientation-message';
    this.dialog.append(this.title, this.message);
    this.menu.className = 'ui-button';
    this.menu.type = 'button';
    this.menu.addEventListener('click', () => {
      this.dialog.close();
      document.querySelector<HTMLButtonElement>('main > header .pause-toggle')?.click();
    });
    this.dialog.append(this.menu);
    this.dialog.addEventListener('cancel', (event) => event.preventDefault());
    this.dialog.addEventListener('keydown', (event) => event.stopPropagation());
    document.body.append(this.dialog);
    this.removeLanguage = onLanguageChange(() => this.localize());
    this.portrait.addEventListener('change', this.update);
    this.observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    const content = document.getElementById('game-content');

    if (content) this.observer.observe(content, { childList: true });
    this.localize();
    this.update();
  }

  private localize() {
    this.title.textContent = t('rotateDeviceTitle');
    this.message.textContent = t('rotateDeviceMessage');
    this.menu.textContent = t('mainMenu');
  }

  private readonly update = () => {
    const screens = document.documentElement.classList;
    const blocked =
      this.portrait.matches &&
      document.querySelector('.game-menu') !== null &&
      !screens.contains('menu-open') &&
      !screens.contains('room-selecting');

    if (blocked && !this.dialog.open) this.dialog.showModal();
    else if (!blocked && this.dialog.open) this.dialog.close();
  };

  destroy() {
    this.portrait.removeEventListener('change', this.update);
    this.observer.disconnect();
    this.removeLanguage();
    this.dialog.remove();
  }
}
