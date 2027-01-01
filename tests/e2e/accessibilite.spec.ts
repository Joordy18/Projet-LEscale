import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { accounts, login, slotInDays } from './support';

// Accessibilité WCAG 2.2 AA sur les parcours principaux (CDC 6.3) : contrôle automatique avec axe-core,
// à compléter par une vérification manuelle (clavier, lecteur d'écran) selon le RGAA.
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(tags).analyze();

  expect(
    results.violations.map((violation) => `${violation.id} : ${violation.nodes.length} élément(s)`),
  ).toEqual([]);
}

test.describe('pages publiques', () => {
  for (const path of [
    '/',
    '/?category=ROOM',
    '/connexion',
    '/aide',
    '/accessibilite',
    '/confidentialite',
  ]) {
    test(`${path} n’a pas de violation détectable`, async ({ page }) => {
      await page.goto(path);
      await expectNoViolations(page);
    });
  }

  test('la fiche d’une ressource n’a pas de violation détectable', async ({ page }) => {
    await page.goto('/ressources/salle-des-tilleuls');
    await expectNoViolations(page);
  });
});

test.describe('parcours connecté', () => {
  test('réservation et liste des réservations', async ({ page }) => {
    await login(page, accounts.camille);
    await page.goto('/ressources/salle-des-erables/reserver');
    await expectNoViolations(page);
    await page.goto('/reservations');
    await expectNoViolations(page);
    await page.goto('/notifications');
    await expectNoViolations(page);
    await page.goto('/mon-compte');
    await expectNoViolations(page);
  });

  test('pages de gestion', async ({ page }) => {
    await login(page, accounts.manager);

    for (const path of [
      '/gestion',
      '/gestion/demandes',
      '/gestion/reservations',
      '/gestion/ressources',
      '/gestion/ressources/nouveau',
      '/gestion/journal',
    ]) {
      await page.goto(path);
      await expectNoViolations(page);
    }
  });
});

/** Avance avec la touche Tab jusqu'à l'élément voulu, comme une personne sans souris. */
async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible();

  for (let press = 0; press < 80; press += 1) {
    await page.keyboard.press('Tab');

    if (await target.evaluate((element) => element === document.activeElement)) {
      return;
    }
  }

  throw new Error(`Élément inatteignable au clavier : ${target}`);
}

test('rechercher, réserver et annuler se font au clavier seul (CDC 6.3)', async ({ page }) => {
  await login(page, accounts.ines);

  // Recherche
  await page.goto('/');
  await tabTo(page, page.getByLabel('Mot-clé'));
  await page.keyboard.type('charmilles');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: /1 ressource proposée/ })).toBeVisible();
  await tabTo(page, page.getByRole('link', { name: /Voir le détail/ }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Salle des Charmilles' })).toBeVisible();

  // Réservation ; la saisie dans le sélecteur de date dépend de la langue du navigateur, d'où `fill`.
  const slot = slotInDays(11, '16:00', '17:00');

  await tabTo(page, page.getByRole('link', { name: /^Réserver/ }));
  await page.keyboard.press('Enter');
  await tabTo(page, page.getByLabel(/^Début/));
  await page.getByLabel(/^Début/).fill(slot.startsAt);
  await tabTo(page, page.getByLabel(/^Fin/));
  await page.getByLabel(/^Fin/).fill(slot.endsAt);
  await tabTo(page, page.getByRole('button', { name: 'Confirmer la réservation' }));
  await page.keyboard.press('Enter');
  await expect(page.locator('.alert-success')).toContainText('C’est réservé');

  // Annulation
  await tabTo(
    page,
    page.getByRole('button', { name: /Annuler la réservation de Salle des Charmilles/ }),
  );
  await page.keyboard.press('Enter');
  await expect(page.getByText('La réservation a été annulée.')).toBeVisible();
});

test('le formulaire de connexion est utilisable au clavier seul', async ({ page }) => {
  await page.goto('/connexion');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Aller au contenu' })).toBeFocused();

  await page.getByLabel('Adresse e-mail').focus();
  await page.keyboard.type(accounts.camille);
  await page.keyboard.press('Tab');
  await page.keyboard.type('Escale-demo-2026!');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/');
});

test('la page des comptes n’a pas de violation détectable', async ({ page }) => {
  await login(page, accounts.admin);
  await page.goto('/admin/comptes');
  await expectNoViolations(page);
});

test('les erreurs de formulaire sont annoncées et reliées à leur champ', async ({ page }) => {
  await page.goto('/connexion');
  // La validation native du navigateur est désactivée pour tester les messages du serveur.
  await page.locator('main form').evaluate((form) => ((form as HTMLFormElement).noValidate = true));
  await page.getByLabel('Adresse e-mail').fill('pas-une-adresse');
  await page.getByLabel('Mot de passe').fill('x');
  await page.getByRole('button', { name: 'Se connecter' }).click();

  await expect(page.locator('.alert-error')).toBeFocused();
  await expect(page.getByLabel('Adresse e-mail')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Adresse e-mail')).toHaveAccessibleDescription(
    /adresse e-mail valide/,
  );
});
