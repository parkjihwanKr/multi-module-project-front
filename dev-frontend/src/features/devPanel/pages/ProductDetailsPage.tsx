import {useParams} from "react-router-dom";
import {ProductDetails} from "@/features/devPanel/components/products/ProductDetails.tsx";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  return (
      <ProductDetails
          id={id}
      />
  );
}