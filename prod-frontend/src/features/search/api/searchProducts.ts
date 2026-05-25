export type ProductSearchRequest = {
  keyword: string;
};

export async function requestProductSearch({ keyword }: ProductSearchRequest) {
  await new Promise((resolve) => window.setTimeout(resolve, 150));

  return {
    keyword,
    requestedAt: new Date().toISOString(),
  };
}
