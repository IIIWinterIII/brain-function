/** Просит браузер не удалять данные приложения при нехватке места. Ответ «нет» ничего не ломает. */
export async function protectStorage(): Promise<void> {
  try {
    if (!(await navigator.storage.persisted())) await navigator.storage.persist();
  } catch {
    /* старый браузер: остаётся копия в файле */
  }
}
