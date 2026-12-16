import fashionIcon from "../../../asset/icon/categories/category-fashion.svg";
import beautyIcon from "../../../asset/icon/categories/category-beauty.svg";
import digitalIcon from "../../../asset/icon/categories/category-digital.svg";
import livingIcon from "../../../asset/icon/categories/category-living.svg";
import foodIcon from "../../../asset/icon/categories/category-food.svg";
import petIcon from "../../../asset/icon/categories/category-pet.svg";
import sportsIcon from "../../../asset/icon/categories/category-sports.svg";
import giftIcon from "../../../asset/icon/categories/category-gift.svg";
import type { CategorySummary } from "../types";

export const categories: CategorySummary[] = [
  {
    name: "패션",
    imageSrc: fashionIcon,
    href: "/products/all?tag=FASHION",
  },
  {
    name: "뷰티",
    imageSrc: beautyIcon,
  },
  {
    name: "디지털",
    imageSrc: digitalIcon,
  },
  {
    name: "리빙",
    imageSrc: livingIcon,
  },
  {
    name: "푸드",
    imageSrc: foodIcon,
  },
  {
    name: "반려",
    imageSrc: petIcon,
  },
  {
    name: "스포츠",
    imageSrc: sportsIcon,
  },
  {
    name: "선물",
    imageSrc: giftIcon,
  },
];
