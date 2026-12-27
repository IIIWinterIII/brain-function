export function downloadText(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // Браузеру нужно время начать загрузку
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
