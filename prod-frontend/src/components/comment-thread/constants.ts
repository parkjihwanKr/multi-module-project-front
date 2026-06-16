import certShieldIcon from "../../asset/icon/products/cert-shield.svg";
import registeredCalendarIcon from "../../asset/icon/products/registered-calendar.svg";
import sellerUserIcon from "../../asset/icon/products/seller-user.svg";
import typeTagIcon from "../../asset/icon/products/type-tag.svg";
import mascot01 from "../../asset/mascots/mascot-cat-01.png";
import mascot02 from "../../asset/mascots/mascot-cat-02.png";
import mascot03 from "../../asset/mascots/mascot-cat-03.png";
import mascot04 from "../../asset/mascots/mascot-cat-04.png";
import mascot05 from "../../asset/mascots/mascot-cat-05.png";
import mascot06 from "../../asset/mascots/mascot-cat-06.png";
import mascot07 from "../../asset/mascots/mascot-cat-07.png";
import mascot08 from "../../asset/mascots/mascot-cat-08.png";
import mascot09 from "../../asset/mascots/mascot-cat-09.png";
import mascot10 from "../../asset/mascots/mascot-cat-10.png";
import type { OwnedReactionResource } from "./types";

export const REACTION_PAGE_SIZE = 10;

export const avatarIcons = [sellerUserIcon, typeTagIcon, registeredCalendarIcon, certShieldIcon];

export const ownedReactionResources: OwnedReactionResource[] = [
  { id: "mememoji-01", image: mascot01, label: "선글라스", symbol: "선글라스", type: "mememoji" },
  { id: "mememoji-02", image: mascot02, label: "좋아요", symbol: "좋아요", type: "mememoji" },
  { id: "mememoji-03", image: mascot03, label: "사이즈", symbol: "사이즈", type: "mememoji" },
  { id: "mememoji-04", image: mascot04, label: "컬러", symbol: "컬러", type: "mememoji" },
  { id: "mememoji-05", image: mascot05, label: "페인트", symbol: "페인트", type: "mememoji" },
  { id: "mememoji-06", image: mascot06, label: "하트", symbol: "하트", type: "mememoji" },
  { id: "mememoji-07", image: mascot07, label: "웃음", symbol: "웃음", type: "mememoji" },
  { id: "mememoji-08", image: mascot08, label: "휴식", symbol: "휴식", type: "mememoji" },
  { id: "mememoji-09", image: mascot09, label: "코인", symbol: "코인", type: "mememoji" },
  { id: "mememoji-10", image: mascot10, label: "인사", symbol: "인사", type: "mememoji" },
];
