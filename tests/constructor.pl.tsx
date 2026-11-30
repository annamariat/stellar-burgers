import { expect, test } from '@playwright/test';

import {
  bun,
  cutlet,
  ingredientsResponseBody,
  orderResponse,
  sauce,
  userResponse,
} from './fixtures';

import type { Locator, Page } from '@playwright/test';

const ACCESS_TOKEN = 'Bearer mock-access-token';
const REFRESH_TOKEN = 'mock-refresh-token';

/** Перехват запросов к API: ингредиенты отдаются из HAR-файла */
const mockApi = async (page: Page): Promise<void> => {
  await page.route('**/api/ingredients', (route) =>
    route.fulfill({ contentType: 'application/json', body: ingredientsResponseBody })
  );
  await page.route('**/api/orders/all', (route) =>
    route.fulfill({ json: { success: true, orders: [], total: 0, totalToday: 0 } })
  );
};

const addIngredient = async (page: Page, id: string): Promise<void> => {
  await page
    .getByTestId(`ingredient-${id}`)
    .getByRole('button', { name: 'Добавить' })
    .click();
};

test.describe('Страница конструктора бургера', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    await expect(page.getByTestId(`ingredient-${bun._id}`)).toBeVisible();
  });

  test.describe('добавление ингредиентов в конструктор', () => {
    test('добавляет булку сверху и снизу', async ({ page }) => {
      await addIngredient(page, bun._id);

      await expect(page.getByTestId('constructor-bun-top')).toContainText(
        `${bun.name} (верх)`
      );
      await expect(page.getByTestId('constructor-bun-bottom')).toContainText(
        `${bun.name} (низ)`
      );
    });

    test('добавляет начинку и соус в список', async ({ page }) => {
      await addIngredient(page, cutlet._id);
      await addIngredient(page, sauce._id);

      const fillings = page.getByTestId('constructor-fillings');
      await expect(fillings).toContainText(cutlet.name);
      await expect(fillings).toContainText(sauce.name);
    });

    test('удаляет начинку после анимации исчезновения', async ({ page }) => {
      await addIngredient(page, cutlet._id);
      await addIngredient(page, sauce._id);

      const fillings = page.getByTestId('constructor-fillings');
      const cutletItem = fillings.locator('li').filter({ hasText: cutlet.name });
      await cutletItem.locator('.constructor-element__action svg').click();

      /* Элемент сначала анимируется, а затем удаляется из DOM */
      await expect(cutletItem).toHaveCount(0);
      await expect(fillings).toContainText(sauce.name);
    });
  });

  test.describe('модальное окно ингредиента', () => {
    const modal = (page: Page): Locator => page.getByTestId('modal');

    test.beforeEach(async ({ page }) => {
      await page.getByTestId(`ingredient-${cutlet._id}`).getByRole('link').click();
      await expect(modal(page)).toBeVisible();
    });

    test('открывается с данными выбранного ингредиента', async ({ page }) => {
      await expect(modal(page)).toContainText('Детали ингредиента');
      await expect(modal(page)).toContainText(cutlet.name);
      await expect(modal(page)).toContainText(String(cutlet.calories));
      await expect(page).toHaveURL(`/ingredients/${cutlet._id}`);
    });

    test('закрывается по клику на крестик', async ({ page }) => {
      await page.getByTestId('modal-close').click();

      await expect(modal(page)).toHaveCount(0);
      await expect(page).toHaveURL('/');
    });

    test('закрывается по клику на оверлей', async ({ page }) => {
      /* Окно стоит по центру, поэтому кликаем в угол оверлея */
      await page.getByTestId('modal-overlay').click({ position: { x: 20, y: 20 } });

      await expect(modal(page)).toHaveCount(0);
      await expect(page).toHaveURL('/');
    });
  });
});

test.describe('Оформление заказа', () => {
  test.beforeEach(async ({ page, context, baseURL }) => {
    /* Моковые токены авторизации */
    await context.addCookies([
      { name: 'accessToken', value: encodeURIComponent(ACCESS_TOKEN), url: baseURL! },
    ]);
    await context.addInitScript((token) => {
      window.localStorage.setItem('refreshToken', token);
    }, REFRESH_TOKEN);

    await mockApi(page);
    await page.route('**/api/auth/user', (route) =>
      route.fulfill({ json: userResponse })
    );
    await page.route('**/api/orders', (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({ json: orderResponse })
        : route.fulfill({ json: { success: true, orders: [], total: 0, totalToday: 0 } })
    );

    await page.goto('/');
    await expect(page.getByTestId(`ingredient-${bun._id}`)).toBeVisible();
  });

  test.afterEach(async ({ context }) => {
    await context.clearCookies();
  });

  test('собирает бургер, оформляет заказ и очищает конструктор', async ({ page }) => {
    await addIngredient(page, bun._id);
    await addIngredient(page, cutlet._id);

    const orderRequest = page.waitForRequest(
      (req) => req.url().endsWith('/api/orders') && req.method() === 'POST'
    );
    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    /* В запросе — токен и ингредиенты: булка, начинка, булка */
    const request = await orderRequest;
    expect(request.headers().authorization).toBe(ACCESS_TOKEN);
    expect(request.postDataJSON()).toEqual({
      ingredients: [bun._id, cutlet._id, bun._id],
    });

    /* Модальное окно с верным номером заказа */
    const modal = page.getByTestId('modal');
    await expect(modal).toBeVisible();
    await expect(page.getByTestId('order-number')).toHaveText(
      String(orderResponse.order.number)
    );

    /* Конструктор пуст */
    const burgerConstructor = page.getByTestId('burger-constructor');
    await expect(page.getByTestId('constructor-bun-top')).toHaveCount(0);
    await expect(page.getByTestId('constructor-bun-bottom')).toHaveCount(0);
    await expect(burgerConstructor).toContainText('Выберите булки');
    await expect(burgerConstructor).toContainText('Выберите начинку');

    /* Окно закрывается */
    await page.getByTestId('modal-close').click();
    await expect(modal).toHaveCount(0);
  });

  test('кнопка неактивна, пока не выбрана булка', async ({ page }) => {
    const orderButton = page.getByRole('button', { name: 'Оформить заказ' });
    await addIngredient(page, cutlet._id);
    await expect(orderButton).toBeDisabled();
    await expect(page.getByTestId('burger-constructor')).toContainText(
      'Чтобы оформить заказ, выберите булку'
    );

    await addIngredient(page, bun._id);
    await expect(orderButton).toBeEnabled();
  });

  test('показывает ошибку сервера в модальном окне', async ({ page }) => {
    await page.route('**/api/orders', (route) =>
      route.fulfill({
        status: 400,
        json: { success: false, message: 'One or more ids provided are incorrect' },
      })
    );
    await addIngredient(page, bun._id);
    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    await expect(page.getByTestId('modal')).toContainText('Не удалось оформить заказ');
    await expect(page.getByTestId('order-error')).toHaveText(
      'One or more ids provided are incorrect'
    );
    /* Собранный бургер не потерялся */
    await expect(page.getByTestId('constructor-bun-top')).toBeVisible();
  });

  test('при недействительном токене отправляет на вход', async ({ page }) => {
    await page.route('**/api/orders', (route) =>
      route.fulfill({
        status: 403,
        json: { success: false, message: 'invalid signature' },
      })
    );
    await addIngredient(page, bun._id);
    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    await expect(page).toHaveURL(/\/login$/);
    expect(await page.evaluate(() => localStorage.getItem('refreshToken'))).toBeNull();
  });
});
