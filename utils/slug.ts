export function toTestId(productName: string): string {
  return productName.toLowerCase().replaceAll(' ', '-');
}
