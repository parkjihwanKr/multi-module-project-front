export type FileMetaInput = {
  key: string;
  contentType: string;
  size: number;
};

export type ProductCreateInput = {
  name: string;
  description: string;
  quantity: number;
  price: number;
  images: FileMetaInput[];
  certificates: FileMetaInput[];
};
