import { test, expect } from '@playwright/test';

test('un utilisateur cree une tache, la voit apparaitre puis la marque comme terminee', async ({
  page,
}) => {
  const title = `Preparer la demo ${Date.now()}`;

  await page.goto('/');

  await page.getByTestId('task-title-input').fill(title);
  await page.getByTestId('task-priority-select').selectOption('high');
  await page.getByTestId('task-submit-button').click();

  const taskItem = page.locator('[data-testid="task-list"] li', { hasText: title });
  await expect(taskItem).toBeVisible();
  await expect(taskItem.getByText('Haute')).toBeVisible();

  await taskItem.getByRole('button', { name: 'Terminer' }).click();

  await expect(taskItem.getByText('Terminee')).toBeVisible();

  await page.getByTestId('status-filter-pending').click();
  await expect(page.locator('[data-testid="task-list"] li', { hasText: title })).toHaveCount(0);

  await page.getByTestId('status-filter-done').click();
  await expect(page.locator('[data-testid="task-list"] li', { hasText: title })).toBeVisible();
});
