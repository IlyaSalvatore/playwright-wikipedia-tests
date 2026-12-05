import { expect, test } from '@playwright/test';

test.describe('Тестирование веб-сервиса Википедия (ru.wikipedia.org)', () => {
  test('Основной E2E-сценарий: проверка текстов, формы поиска и переходов по страницам', async ({
    page,
  }) => {
    await test.step('Шаг 1. Проверка наличия определенных текстов на Заглавной странице', async () => {
      await page.goto('/wiki/Заглавная_страница');

      await expect(page).toHaveTitle(/Википедия/);

      const mainContent = page.locator('#mw-content-text');
      await expect(mainContent).toBeVisible();
      await expect(mainContent).toContainText('Добро пожаловать в');
      await expect(mainContent).toContainText(
        'свободную энциклопедию, которую может редактировать каждый',
      );
      await expect(mainContent).toContainText('Избранная статья');
    });

    await test.step('Шаг 2. Работа с интерактивными элементами и формой поиска в шапке сайта', async () => {
      const searchInput = page.locator('#searchform input[name="search"]');
      await expect(searchInput).toBeVisible();
      await expect(searchInput).toBeEnabled();
      await expect(searchInput).toHaveAttribute('placeholder', /Искать в Википедии/);

      await searchInput.click();
      await searchInput.fill('Playwright');
      await expect(searchInput).toHaveValue('Playwright');

      await searchInput.clear();
      await expect(searchInput).toHaveValue('');

      await searchInput.pressSequentially('TypeScript', { delay: 40 });
      await expect(searchInput).toHaveValue('TypeScript');

      const suggestions = page.locator('#searchform .cdx-menu-item');
      await suggestions
        .first()
        .waitFor({ state: 'visible', timeout: 5_000 })
        .catch(() => {});

      const searchButton = page.locator('#searchform button');
      await expect(searchButton).toBeVisible();
      await expect(searchButton).toBeEnabled();
      await searchButton.click();
    });

    await test.step('Шаг 3. Проверка смены страницы после отправки формы поиска', async () => {
      await expect(page).toHaveURL(/\/wiki\/TypeScript/);

      const heading = page.locator('#firstHeading');
      await expect(heading).toBeVisible();
      await expect(heading).toHaveText('TypeScript');

      const articleContent = page.locator('#mw-content-text');
      await expect(articleContent).toContainText('Microsoft');
      await expect(articleContent).toContainText('JavaScript');
    });

    await test.step('Шаг 4. Переход на другую страницу сайта по внутренней гиперссылке статьи', async () => {
      const jsLink = page
        .locator('#mw-content-text a[href$="/wiki/JavaScript"]')
        .first();
      await expect(jsLink).toBeVisible();
      await jsLink.click();

      await expect(page).toHaveURL(/\/wiki\/JavaScript/);
      await expect(page.locator('#firstHeading')).toContainText('JavaScript');
    });
  });

  test('Расширенный поиск (Служебная:Поиск): работа с формой и переход к статье из выдачи', async ({
    page,
  }) => {
    await test.step('Шаг 1. Открытие страницы Служебная:Поиск и проверка текстов интерфейса', async () => {
      await page.goto('/w/index.php?title=Служебная:Поиск');

      await expect(page.locator('#firstHeading')).toContainText('Поиск');
      await expect(page.locator('#search')).toBeVisible();
    });

    await test.step('Шаг 2. Заполнение поисковой формы и отправка запроса', async () => {
      const input = page.locator('#search #searchText input[name="search"]');
      await expect(input).toBeVisible();
      await input.fill('Selenium');
      await expect(input).toHaveValue('Selenium');

      const submitButton = page.locator('#search button[type="submit"]');
      await expect(submitButton).toBeVisible();
      await submitButton.click();

      await expect(page).toHaveURL(/search=Selenium/);

      const resultsList = page.locator('.mw-search-results');
      await expect(resultsList).toBeVisible();

      const resultLinks = resultsList.locator('.mw-search-result-heading a');
      expect(await resultLinks.count()).toBeGreaterThan(0);
    });

    await test.step('Шаг 3. Переход из результатов поиска на страницу выбранной статьи', async () => {
      const firstResult = page
        .locator('.mw-search-results .mw-search-result-heading a')
        .first();
      await expect(firstResult).toBeVisible();

      const targetTitle = (await firstResult.innerText()).trim();
      await firstResult.click();

      await expect(page).toHaveURL(/\/wiki\//);
      await expect(page.locator('#firstHeading')).toContainText(targetTitle);
    });
  });
});
