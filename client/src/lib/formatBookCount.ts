/** صياغة عدد الكتب المنشورة وفق قواعد العدد في العربية */
export function formatPublishedCount(count: number): string {
  if (count === 1) return "كتاب واحد منشور";
  if (count === 2) return "كتابان منشوران";
  if (count >= 3 && count <= 10) return `${count} كتب منشورة`;
  return `${count} كتابًا منشورًا`;
}
