import {useNavigate, useParams} from "react-router-dom";
import React from "react";
import {ProductDetails} from "@/features/devPanel/components/products/ProductDetails.tsx";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  return <ProductDetails id={id} onBack={() => navigate(-1)} />;
}